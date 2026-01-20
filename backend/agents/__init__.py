"""
Scatter AI Backend Agents
=========================
Production-ready AI agents with tool integrations.
"""

from .research_agent import (
    ResearchAgent,
    DuckDuckGoSearchClient,
    BedrockClient,
    SearchResult,
    ResearchResponse,
    create_api_router
)

__all__ = [
    'ResearchAgent',
    'DuckDuckGoSearchClient',
    'BedrockClient',
    'SearchResult',
    'ResearchResponse',
    'create_api_router'
]

__version__ = '1.0.0'
