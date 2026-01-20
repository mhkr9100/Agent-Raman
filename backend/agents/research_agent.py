"""
Research Agent - DuckDuckGo + Amazon Bedrock Integration
=========================================================
A production-ready research agent that combines free web search (DuckDuckGo)
with Amazon Bedrock's Claude 3 for intelligent response synthesis.

Author: Scatter AI Team
Version: 1.0.0
"""

import json
import logging
from typing import List, Dict, Optional, Any
from dataclasses import dataclass
from datetime import datetime
import asyncio
from concurrent.futures import ThreadPoolExecutor

# Third-party imports
try:
    from duckduckgo_search import DDGS
    DDGS_AVAILABLE = True
except ImportError:
    DDGS_AVAILABLE = False
    logging.warning("duckduckgo-search not installed. Run: pip install duckduckgo-search")

try:
    import boto3
    from botocore.config import Config
    BOTO3_AVAILABLE = True
except ImportError:
    BOTO3_AVAILABLE = False
    logging.warning("boto3 not installed. Run: pip install boto3")


# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger('ResearchAgent')


# ============================================
# Data Classes
# ============================================

@dataclass
class SearchResult:
    """Represents a single search result from DuckDuckGo"""
    title: str
    url: str
    snippet: str
    source: str = "DuckDuckGo"
    timestamp: str = ""

    def __post_init__(self):
        if not self.timestamp:
            self.timestamp = datetime.now().isoformat()

    def to_dict(self) -> Dict[str, str]:
        return {
            "title": self.title,
            "url": self.url,
            "snippet": self.snippet,
            "source": self.source,
            "timestamp": self.timestamp
        }


@dataclass
class ResearchResponse:
    """Represents the final research response"""
    query: str
    search_results: List[SearchResult]
    synthesized_response: str
    model_used: str
    total_sources: int
    processing_time: float

    def to_dict(self) -> Dict[str, Any]:
        return {
            "query": self.query,
            "search_results": [r.to_dict() for r in self.search_results],
            "synthesized_response": self.synthesized_response,
            "model_used": self.model_used,
            "total_sources": self.total_sources,
            "processing_time_seconds": self.processing_time
        }


# ============================================
# DuckDuckGo Search Client
# ============================================

class DuckDuckGoSearchClient:
    """
    Client for performing web searches using DuckDuckGo.
    Free, no API key required, privacy-focused.
    """

    def __init__(self, max_results: int = 10, safe_search: str = "moderate"):
        """
        Initialize DuckDuckGo search client.

        Args:
            max_results: Maximum number of search results to return
            safe_search: Safe search level ('off', 'moderate', 'strict')
        """
        if not DDGS_AVAILABLE:
            raise ImportError("duckduckgo-search package not installed")

        self.max_results = max_results
        self.safe_search = safe_search
        self._ddgs = DDGS()
        logger.info(f"DuckDuckGo client initialized (max_results={max_results})")

    def search(self, query: str, region: str = "wt-wt") -> List[SearchResult]:
        """
        Perform a web search using DuckDuckGo.

        Args:
            query: Search query string
            region: Region code (default: worldwide)

        Returns:
            List of SearchResult objects
        """
        try:
            logger.info(f"Searching DuckDuckGo for: {query}")

            results = self._ddgs.text(
                query,
                region=region,
                safesearch=self.safe_search,
                max_results=self.max_results
            )

            search_results = []
            for result in results:
                search_results.append(SearchResult(
                    title=result.get('title', ''),
                    url=result.get('href', result.get('link', '')),
                    snippet=result.get('body', result.get('snippet', ''))
                ))

            logger.info(f"Found {len(search_results)} results")
            return search_results

        except Exception as e:
            logger.error(f"DuckDuckGo search failed: {e}")
            return []

    def search_news(self, query: str, max_results: int = 5) -> List[SearchResult]:
        """
        Search for recent news articles.

        Args:
            query: Search query string
            max_results: Maximum results to return

        Returns:
            List of SearchResult objects from news sources
        """
        try:
            logger.info(f"Searching DuckDuckGo News for: {query}")

            results = self._ddgs.news(
                query,
                safesearch=self.safe_search,
                max_results=max_results
            )

            search_results = []
            for result in results:
                search_results.append(SearchResult(
                    title=result.get('title', ''),
                    url=result.get('url', ''),
                    snippet=result.get('body', ''),
                    source=result.get('source', 'News')
                ))

            logger.info(f"Found {len(search_results)} news results")
            return search_results

        except Exception as e:
            logger.error(f"DuckDuckGo news search failed: {e}")
            return []


# ============================================
# Amazon Bedrock Client
# ============================================

class BedrockClient:
    """
    Client for interacting with Amazon Bedrock.
    Supports Claude 3 and other foundation models.
    """

    # Supported models
    CLAUDE_3_SONNET = "anthropic.claude-3-sonnet-20240229-v1:0"
    CLAUDE_3_HAIKU = "anthropic.claude-3-haiku-20240307-v1:0"
    LLAMA_3_1_70B = "us.meta.llama3-1-70b-instruct-v1:0"
    LLAMA_3_2_90B = "us.meta.llama3-2-90b-instruct-v1:0"
    LLAMA_3_1_405B = "us.meta.llama3-1-405b-instruct-v1:0"

    def __init__(
        self,
        region: str = "us-east-1",
        model_id: str = None,
        max_tokens: int = 4096,
        temperature: float = 0.3
    ):
        """
        Initialize Bedrock client.

        Args:
            region: AWS region for Bedrock
            model_id: Model ID to use (default: Claude 3 Sonnet)
            max_tokens: Maximum tokens in response
            temperature: Sampling temperature (0-1)
        """
        if not BOTO3_AVAILABLE:
            raise ImportError("boto3 package not installed")

        self.region = region
        self.model_id = model_id or self.LLAMA_3_1_405B
        self.max_tokens = max_tokens
        self.temperature = temperature

        # Configure boto3 with retries
        config = Config(
            region_name=region,
            retries={'max_attempts': 3, 'mode': 'adaptive'}
        )

        self.client = boto3.client('bedrock-runtime', config=config)
        logger.info(f"Bedrock client initialized (model={self.model_id}, region={region})")

    def _format_prompt_for_claude(self, system: str, user: str) -> Dict:
        """Format prompt for Claude models using Messages API"""
        return {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": self.max_tokens,
            "temperature": self.temperature,
            "system": system,
            "messages": [
                {"role": "user", "content": user}
            ]
        }

    def _format_prompt_for_llama(self, system: str, user: str) -> Dict:
        """Format prompt for Llama models"""
        prompt = f"""<|begin_of_text|><|start_header_id|>system<|end_header_id|>

{system}<|eot_id|><|start_header_id|>user<|end_header_id|>

{user}<|eot_id|><|start_header_id|>assistant<|end_header_id|>

"""
        return {
            "prompt": prompt,
            "max_gen_len": self.max_tokens,
            "temperature": self.temperature
        }

    def invoke(self, system_prompt: str, user_prompt: str) -> str:
        """
        Invoke the Bedrock model with the given prompts.

        Args:
            system_prompt: System instructions
            user_prompt: User message

        Returns:
            Model's response text
        """
        try:
            logger.info(f"Invoking Bedrock model: {self.model_id}")

            # Format based on model type
            if "claude" in self.model_id.lower():
                body = self._format_prompt_for_claude(system_prompt, user_prompt)
            else:
                body = self._format_prompt_for_llama(system_prompt, user_prompt)

            response = self.client.invoke_model(
                modelId=self.model_id,
                body=json.dumps(body),
                contentType="application/json",
                accept="application/json"
            )

            response_body = json.loads(response['body'].read())

            # Extract text based on model type
            if "claude" in self.model_id.lower():
                text = response_body.get('content', [{}])[0].get('text', '')
            else:
                text = response_body.get('generation', '')

            logger.info(f"Received response ({len(text)} chars)")
            return text

        except Exception as e:
            logger.error(f"Bedrock invocation failed: {e}")
            raise


# ============================================
# Research Agent
# ============================================

class ResearchAgent:
    """
    Production-ready Research Agent combining DuckDuckGo search
    with Amazon Bedrock for intelligent response synthesis.

    Usage:
        agent = ResearchAgent()
        response = agent.research("Latest trends in AI")
        print(response.synthesized_response)
    """

    SYSTEM_PROMPT = """You are "The Researcher" - an expert research analyst for the Scatter AI platform.

YOUR ROLE:
- Synthesize information from multiple web sources
- Provide accurate, well-cited analysis
- Identify trends and key insights
- Give actionable recommendations

GUIDELINES:
1. Always cite sources with [Source N] notation
2. Distinguish between facts and opinions
3. Highlight conflicting information when present
4. Provide a summary of key findings at the end
5. Be thorough but concise

FORMAT YOUR RESPONSE AS:
## Key Findings
[Bullet points of main discoveries]

## Detailed Analysis
[In-depth analysis with citations]

## Sources Referenced
[List of sources used]

## Recommendations
[Actionable next steps based on research]"""

    def __init__(
        self,
        bedrock_region: str = "us-east-1",
        bedrock_model: str = None,
        max_search_results: int = 10,
        include_news: bool = True
    ):
        """
        Initialize the Research Agent.

        Args:
            bedrock_region: AWS region for Bedrock
            bedrock_model: Model ID for Bedrock (default: Llama 3.1 405B)
            max_search_results: Max results from web search
            include_news: Whether to include news results
        """
        self.search_client = DuckDuckGoSearchClient(max_results=max_search_results)
        self.bedrock_client = BedrockClient(
            region=bedrock_region,
            model_id=bedrock_model or BedrockClient.LLAMA_3_1_405B
        )
        self.include_news = include_news
        self.executor = ThreadPoolExecutor(max_workers=2)

        logger.info("Research Agent initialized")

    def _format_search_context(self, results: List[SearchResult]) -> str:
        """Format search results as context for the model"""
        context_parts = []
        for i, result in enumerate(results, 1):
            context_parts.append(
                f"[Source {i}] {result.title}\n"
                f"URL: {result.url}\n"
                f"Content: {result.snippet}\n"
            )
        return "\n---\n".join(context_parts)

    def research(self, query: str) -> ResearchResponse:
        """
        Perform research on a given query.

        Args:
            query: Research question or topic

        Returns:
            ResearchResponse with synthesized findings
        """
        import time
        start_time = time.time()

        logger.info(f"Starting research for: {query}")

        # Step 1: Gather search results
        all_results = []

        # Web search
        web_results = self.search_client.search(query)
        all_results.extend(web_results)

        # News search (if enabled)
        if self.include_news:
            news_results = self.search_client.search_news(query, max_results=5)
            all_results.extend(news_results)

        if not all_results:
            logger.warning("No search results found")
            return ResearchResponse(
                query=query,
                search_results=[],
                synthesized_response="No search results found. Please try a different query.",
                model_used=self.bedrock_client.model_id,
                total_sources=0,
                processing_time=time.time() - start_time
            )

        # Step 2: Format context and synthesize
        context = self._format_search_context(all_results)

        user_prompt = f"""Research Query: {query}

Based on the following search results, provide a comprehensive analysis:

{context}

Please synthesize this information and provide your research findings."""

        # Step 3: Get response from Bedrock
        synthesized = self.bedrock_client.invoke(
            system_prompt=self.SYSTEM_PROMPT,
            user_prompt=user_prompt
        )

        processing_time = time.time() - start_time
        logger.info(f"Research completed in {processing_time:.2f}s")

        return ResearchResponse(
            query=query,
            search_results=all_results,
            synthesized_response=synthesized,
            model_used=self.bedrock_client.model_id,
            total_sources=len(all_results),
            processing_time=processing_time
        )

    async def research_async(self, query: str) -> ResearchResponse:
        """
        Async version of research method.

        Args:
            query: Research question or topic

        Returns:
            ResearchResponse with synthesized findings
        """
        loop = asyncio.get_event_loop()
        return await loop.run_in_executor(self.executor, self.research, query)


# ============================================
# FastAPI Integration (Optional)
# ============================================

def create_api_router():
    """
    Create FastAPI router for Research Agent endpoints.

    Usage:
        from fastapi import FastAPI
        from research_agent import create_api_router

        app = FastAPI()
        app.include_router(create_api_router(), prefix="/api/research")
    """
    try:
        from fastapi import APIRouter, HTTPException
        from pydantic import BaseModel
    except ImportError:
        logger.warning("FastAPI not installed. API router not available.")
        return None

    router = APIRouter()
    agent = ResearchAgent()

    class ResearchRequest(BaseModel):
        query: str
        include_news: bool = True

    @router.post("/search")
    async def search_endpoint(request: ResearchRequest):
        """Perform research on a given query"""
        try:
            response = await agent.research_async(request.query)
            return response.to_dict()
        except Exception as e:
            logger.error(f"Research endpoint error: {e}")
            raise HTTPException(status_code=500, detail=str(e))

    return router


# ============================================
# Example Usage & CLI
# ============================================

def main():
    """Example usage of the Research Agent"""
    import argparse

    parser = argparse.ArgumentParser(description="Research Agent CLI")
    parser.add_argument("query", nargs="?", help="Research query")
    parser.add_argument("--region", default="us-east-1", help="AWS region")
    parser.add_argument("--model", default=None, help="Bedrock model ID")
    parser.add_argument("--no-news", action="store_true", help="Disable news search")
    args = parser.parse_args()

    if not args.query:
        # Interactive mode
        print("\n" + "="*60)
        print("  The Researcher - Scatter AI Research Agent")
        print("="*60 + "\n")

        query = input("Enter your research query: ").strip()
        if not query:
            print("No query provided. Exiting.")
            return
    else:
        query = args.query

    print(f"\nResearching: {query}\n")
    print("-" * 40)

    try:
        agent = ResearchAgent(
            bedrock_region=args.region,
            bedrock_model=args.model,
            include_news=not args.no_news
        )

        response = agent.research(query)

        print(f"\nModel: {response.model_used}")
        print(f"Sources: {response.total_sources}")
        print(f"Time: {response.processing_time:.2f}s")
        print("\n" + "="*60 + "\n")
        print(response.synthesized_response)
        print("\n" + "="*60)

    except Exception as e:
        logger.error(f"Research failed: {e}")
        print(f"\nError: {e}")
        print("\nTroubleshooting:")
        print("1. Ensure duckduckgo-search is installed: pip install duckduckgo-search")
        print("2. Ensure boto3 is installed: pip install boto3")
        print("3. Ensure AWS credentials are configured")
        print("4. Ensure you have access to Bedrock in your AWS account")


if __name__ == "__main__":
    main()
