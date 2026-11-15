# Scatter AI Agentic Architecture

```mermaid
flowchart TB
    subgraph User["👤 User Interface"]
        Goal["High-Level Goal/Problem"]
    end
    
    subgraph Prism["🔮 PRISM (Master Orchestrator)"]
        Intent["Intent Analysis"]
        AgentFab["Agent Fabrication"]
        Dispatch["Task Dispatch"]
    end
    
    subgraph Intelligence["🧠 Hybrid Intelligence (Pillar 1)"]
        Gemini["Cloud: Gemini 1.5 (Pro/Flash)"]
        LocalLLM["Local: Ollama (Llama 3.2, etc.)"]
        ReAct["ReAct Reasoning Loop"]
        Parser["Function Call Parser"]
    end
    
    subgraph Planning["📋 Strategy & Goals (Pillar 2)"]
        Decompose["Task Decomposition"]
        TaskList["Agentic Task Queue"]
        Progress["Dynamic Progress Monitoring"]
    end
    
    subgraph Body["🔧 Autonomous Tools (Pillar 3)"]
        WebSearch["web_search (Live context)"]
        URLFetch["url_fetch (Document analysis)"]
        Calculator["calculator (Precision math)"]
        CodeExec["code_execution (Sandboxed)"]
    end
    
    subgraph PersistentState["💾 Neural State (Pillar 4)"]
        Thread["Conversational Thread"]
        Memory["Working Memory (Short-term)"]
        Knowledge["Learned Knowledge (Long-term)"]
    end
    
    subgraph Agents["🤖 Specialized Units"]
        Agent1["Research Agent"]
        Agent2["Coding Agent"]
        Agent3["Analysis Agent"]
    end
    
    Goal --> Prism
    Intent --> AgentFab
    AgentFab --> Agents
    Dispatch --> Agents
    
    Agents --> Intelligence
    Intelligence --> Parser
    Parser --> Planning
    Planning --> Body
    Body --> PersistentState
    PersistentState --> Intelligence
    
    Progress -.-> Prism
    LocalLLM -.->|Local Inference| ReAct
    Gemini -.->|Cloud Reasoning| ReAct
```

## The 4-Pillar Foundation

1. **Intelligence (Pillar 1)**: The core reasoning engine using **ReAct (Reasoning + Acting)**. It supports both high-performance Cloud LLMs (Gemini) and privacy-first Local LLMs (Ollama/Llama).
2. **Planning (Pillar 2)**: Breaks down complex user requests into manageable sub-tasks and assigns them to the right specialists.
3. **Tools (Pillar 3)**: Enables agents to interact with the world via web search, document scraping, and secure code execution.
4. **State (Pillar 4)**: Maintains memory and context across multi-step operations, ensuring agents don't "forget" their objectives.

## The Flow

1. **User gives objective** → Prism analyzes intent
2. **Prism creates agents** → Instantly fabricates specialized agents
3. **Agents use ReAct loop** → Think → Act → Observe → Correct
4. **Tools execute** → Real web search, URL fetch, code execution
5. **State persists** → Memory across steps, context management
6. **Results flow back** → Prism aggregates and presents to user
