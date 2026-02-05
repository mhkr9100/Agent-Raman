# Scatter AI Agentic Architecture

```mermaid
flowchart TB
    subgraph User["👤 User"]
        Goal["High-Level Goal/Problem"]
    end
    
    subgraph Prism["🔮 PRISM (Master Orchestrator)"]
        Intent["Intent Analysis"]
        AgentFab["Agent Fabrication"]
        Dispatch["Task Dispatch"]
    end
    
    subgraph Brain["🧠 The Brain (Pillar 1)"]
        LLM["Gemini API + ReAct"]
        Parser["Function Call Parser"]
    end
    
    subgraph Planning["📋 Planning Module (Pillar 2)"]
        Decompose["Task Decomposition"]
        TaskList["Task Queue"]
        Progress["Progress Tracker"]
    end
    
    subgraph Body["🔧 The Body - Tools (Pillar 3)"]
        WebSearch["web_search"]
        URLFetch["url_fetch"]
        Calculator["calculator"]
        CodeExec["code_execution"]
    end
    
    subgraph State["💾 Agent State (Pillar 4)"]
        Thread["Agent Thread"]
        Memory["Working Memory"]
        History["Action History"]
    end
    
    subgraph Agents["🤖 Specialized Agents"]
        Agent1["Research Agent"]
        Agent2["Coding Agent"]
        Agent3["Analysis Agent"]
    end
    
    Goal --> Prism
    Intent --> AgentFab
    AgentFab --> Agents
    Dispatch --> Agents
    
    Agents --> Brain
    Brain --> Parser
    Parser --> Planning
    Planning --> Body
    Body --> State
    State --> Brain
    
    Progress -.-> Prism
```

## The Flow

1. **User gives objective** → Prism analyzes intent
2. **Prism creates agents** → Instantly fabricates specialized agents
3. **Agents use ReAct loop** → Think → Act → Observe → Correct
4. **Tools execute** → Real web search, URL fetch, code execution
5. **State persists** → Memory across steps, context management
6. **Results flow back** → Prism aggregates and presents to user
