"""
Research Crew - Multi-Agent Research System using CrewAI
=======================================================
A sophisticated multi-agent system that leverages CrewAI to perform
deep research and professional synthesis using Google Gemini.

This replaces the single-script approach with a collaborative team of experts.
"""

import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process
from crewai_tools import DuckDuckGoSearchTool
from langchain_google_genai import ChatGoogleGenerativeAI
from typing import Dict, Any

# Load environment variables
load_dotenv()

class ResearchCrew:
    """
    Assemble a multi-agent team for comprehensive research and reporting.
    """

    def __init__(self, model_id: str = "gemini-1.5-flash"):
        """
        Initialize the Crew with specific LLM.
        """
        self.llm = ChatGoogleGenerativeAI(
            model=model_id,
            verbose=True,
            temperature=0.5,
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )
        self.search_tool = DuckDuckGoSearchTool()
        
    def _create_agents(self) -> Dict[str, Agent]:
        """Define the specialist agents in the crew."""
        
        researcher = Agent(
            role='Senior Research Analyst',
            goal='Uncover cutting-edge developments and hidden insights in {topic}',
            backstory="""You are a world-class research analyst with a knack for 
            finding high-signal information in a sea of noise. You excel at 
            connecting dots across different domains and identifying emerging trends.""",
            tools=[self.search_tool],
            verbose=True,
            allow_delegation=False,
            llm=self.llm
        )

        writer = Agent(
            role='Technical Content Strategist',
            goal='Synthesize complex research into a professional, actionable report on {topic}',
            backstory="""You are an expert at translating technical discoveries into 
            clear, compelling narratives. You know how to structure complex 
            information to be both informative and engaging for stakeholders.""",
            verbose=True,
            allow_delegation=False,
            llm=self.llm
        )

        return {
            "researcher": researcher,
            "writer": writer
        }

    def _create_tasks(self, agents: Dict[str, Agent]) -> list:
        """Define the sequence of tasks for the crew."""
        
        research_task = Task(
            description="""Conduct a comprehensive search on {topic}. 
            1. Identify key players and organizations.
            2. Uncover recent breakthroughs and significant events.
            3. Find technical details or data points that provide evidence.
            4. Identify potential future implications or predictions.
            
            Synthesize your findings into a structured summary with sources included.""",
            expected_output="A comprehensive research digest with key insights and cited sources.",
            agent=agents["researcher"]
        )

        reporting_task = Task(
            description="""Using the research digest provided, create a professional technical report on {topic}.
            The report MUST include:
            - ## Executive Summary: A high-level overview of the topic.
            - ## Detailed Analysis: A deep dive into the research findings with citations.
            - ## Key Trends: Identified patterns and emerging developments.
            - ## Recommendations: Actionable next steps or strategic advice.
            
            Maintain a professional, authoritative yet accessible tone.""",
            expected_output="A full technical report in Markdown format.",
            agent=agents["writer"],
            context=[research_task]
        )

        return [research_task, reporting_task]

    def kickoff(self, topic: str) -> str:
        """
        Execute the crew's research mission.
        """
        agents = self._create_agents()
        tasks = self._create_tasks(agents)
        
        crew = Crew(
            agents=list(agents.values()),
            tasks=tasks,
            process=Process.sequential,
            verbose=True
        )
        
        result = crew.kickoff(inputs={'topic': topic})
        return str(result)

    async def kickoff_async(self, topic: str) -> str:
        """
        Async version of the kickoff method.
        """
        # Note: CrewAI kickoff is currently synchronous, so we run it in a thread
        import asyncio
        from concurrent.futures import ThreadPoolExecutor
        
        loop = asyncio.get_event_loop()
        with ThreadPoolExecutor() as pool:
            return await loop.run_in_executor(pool, self.kickoff, topic)

if __name__ == "__main__":
    # Quick test
    crew = ResearchCrew()
    print(crew.kickoff("The impact of multi-agent systems on software engineering in 2025"))
