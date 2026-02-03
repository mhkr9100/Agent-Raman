"""
Scatter AI Backend Server
=========================
FastAPI server for Research Agent and other AI tools.

Run with: uvicorn server:app --reload --port 8000
"""

import os
import logging
from typing import Optional
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Import agents
from agents.research_agent import ResearchAgent, BedrockClient
try:
    from agents.research_crew import ResearchCrew
    CREW_AVAILABLE = True
except ImportError:
    CREW_AVAILABLE = False
    logger.warning("ResearchCrew dependencies not available. Using legacy ResearchAgent.")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============================================
# Pydantic Models
# ============================================

class ResearchRequest(BaseModel):
    """Request model for research endpoint"""
    query: str = Field(..., min_length=1, max_length=1000, description="Research query")
    include_news: bool = Field(True, description="Include news in search")
    max_results: int = Field(10, ge=1, le=20, description="Max search results")
    use_crew: bool = Field(False, description="Use CrewAI multi-agent orchestration")


class ResearchResponse(BaseModel):
    """Response model for research endpoint"""
    query: str
    synthesized_response: str
    model_used: str
    total_sources: int
    processing_time_seconds: float
    sources: list


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    version: str
    services: dict


# ============================================
# App Configuration
# ============================================

# Global instances
research_agent: Optional[ResearchAgent] = None
research_crew: Optional[Any] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """App lifespan manager - initialize and cleanup resources"""
    global research_agent

    # Startup
    logger.info("Initializing Research Agent...")
    try:
        research_agent = ResearchAgent(
            bedrock_region=os.getenv("AWS_REGION", "us-east-1"),
            bedrock_model=os.getenv("BEDROCK_MODEL", BedrockClient.LLAMA_3_1_405B),
            max_search_results=10,
            include_news=True
        )
        logger.info("Research Agent initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize Research Agent: {e}")
        research_agent = None

    # Initialize Research Crew
    if CREW_AVAILABLE:
        try:
            from agents.research_crew import ResearchCrew
            research_crew = ResearchCrew()
            logger.info("Research Crew initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Research Crew: {e}")
            research_crew = None

    yield

    # Shutdown
    logger.info("Shutting down...")


# Create FastAPI app
app = FastAPI(
    title="Scatter AI Backend",
    description="Backend services for Scatter AI platform including Research Agent",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://*.amazonaws.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================
# Endpoints
# ============================================

@app.get("/", response_model=HealthResponse)
async def root():
    """Root endpoint - health check"""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        services={
            "research_agent": "available" if research_agent else "unavailable",
            "duckduckgo": "available",
            "bedrock": "configured"
        }
    )


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return await root()


@app.post("/api/research", response_model=ResearchResponse)
async def research_endpoint(request: ResearchRequest):
    """
    Perform research on a given query.

    Uses DuckDuckGo for web search and Amazon Bedrock for response synthesis.
    """
    if not research_agent:
        raise HTTPException(
            status_code=503,
            detail="Research Agent not initialized. Check server logs."
        )

    try:
        logger.info(f"Research request: {request.query} (Use Crew: {request.use_crew})")

        # Route to CrewAI if requested and available
        if request.use_crew and CREW_AVAILABLE and research_crew:
            logger.info("Using CrewAI for research...")
            result_text = await research_crew.kickoff_async(request.topic if hasattr(request, 'topic') else request.query)
            
            return ResearchResponse(
                query=request.query,
                synthesized_response=result_text,
                model_used="gemini-1.5-flash (CrewAI)",
                total_sources=0, # Crew doesn't return count directly in simple result
                processing_time_seconds=0, # Need to track
                sources=[]
            )

        # Fallback to legacy agent
        response = await research_agent.research_async(request.query)

        return ResearchResponse(
            query=response.query,
            synthesized_response=response.synthesized_response,
            model_used=response.model_used,
            total_sources=response.total_sources,
            processing_time_seconds=response.processing_time,
            sources=[r.to_dict() for r in response.search_results]
        )

    except Exception as e:
        logger.error(f"Research failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/search")
async def search_only_endpoint(query: str, max_results: int = 10):
    """
    Perform web search only (no AI synthesis).

    Useful for quick lookups without LLM processing.
    """
    if not research_agent:
        raise HTTPException(status_code=503, detail="Service unavailable")

    try:
        results = research_agent.search_client.search(query)
        return {
            "query": query,
            "results": [r.to_dict() for r in results[:max_results]],
            "total": len(results)
        }
    except Exception as e:
        logger.error(f"Search failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============================================
# Run Server
# ============================================

if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")

    print(f"""
    ╔══════════════════════════════════════════════════════════╗
    ║           Scatter AI Backend Server                      ║
    ╠══════════════════════════════════════════════════════════╣
    ║  API Docs:  http://{host}:{port}/docs                      ║
    ║  Health:    http://{host}:{port}/health                    ║
    ║  Research:  POST http://{host}:{port}/api/research         ║
    ╚══════════════════════════════════════════════════════════╝
    """)

    uvicorn.run(
        "server:app",
        host=host,
        port=port,
        reload=True,
        log_level="info"
    )
