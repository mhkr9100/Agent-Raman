
# Scatter AI: Official Documentation

![Scatter AI](https://via.placeholder.com/1200x400/0f172a/22d3ee?text=Scatter+AI:+Spectral+Orchestration)

> **"Refracting single prompts into a spectrum of specialized solutions."**

---

## 1. Executive Summary

**Scatter AI** (formerly Raman AI) is a client-side, multi-model orchestration workbench designed to replace the "one-size-fits-all" approach to Artificial Intelligence.

Inspired by the physics of light scattering, Scatter AI treats your raw problem (the "white beam") as an input that is split by **Prism** and routed to specific, highly specialized model architectures (the "spectrum").

Instead of relying on a single generalist model to be average at everything, Scatter AI allows you to compose **Teams** where a DeepSeek reasoning model handles logic, a Gemini model handles multimodal input, and a Llama model handles high-speed conversational flow—all within a unified, persistent workspace.

---

## 2. Implementation Guide

### Security & Privacy
Scatter AI is a **Client-Side** application.
1.  **Storage**: All data (Employees, Groups, Chat History) is stored in your browser's **IndexedDB**. Data never leaves your device unless it is sent to an inference API (e.g., Google, OpenRouter) to generate a response.
2.  **API Keys**: Keys are stored in environment variables during the build process or can be manually entered in the UI for specific agents.

### Environment Setup
You **MUST** create a `.env` file in the root directory to power the AI models.

Create a file named `.env` and add the following:

```env
# Google Gemini API Key (Required for Base Models)
# Get key: https://aistudio.google.com/app/apikey
API_KEY=your_google_api_key_here

# OpenRouter API Key (Required for DeepSeek, Claude, Mistral)
# Get key: https://openrouter.ai/keys
OPENROUTER_API_KEY=your_openrouter_key_here

# Groq API Key (Required for Llama 70B, Gemma)
# Get key: https://console.groq.com/keys
GROQ_API_KEY=your_groq_key_here
```

---

## 3. The Prism Architecture

### The Orchestrator (Prism)
**Prism** is the heart of Scatter AI. It acts as both the **First Receiver** and the **HR Manager**.

**Orchestration Logic:**
1.  **Input Analysis**: Prism (powered by Gemini 2.0 Flash) analyzes every message.
2.  **Classification**:
    *   **SIMPLE**: If the request is a greeting or simple question, Prism answers directly.
    *   **COMPLEX**: If the request requires deep problem solving, Prism activates **The Council**.
3.  **The Council**: A parallel query is sent to three top-tier models:
    *   **Claude 3.5 Sonnet** (Nuance/Writing)
    *   **Llama 3.3 70B** (General Knowledge/Speed)
    *   **DeepSeek R1** (Logic/Reasoning)
4.  **Synthesis**: Prism reads the outputs of all three models and synthesizes a single, perfect response.

### HR Capabilities
Prism is also your HR Manager. You can speak to Prism naturally to manage your workspace.
*   *"Hire a Python Expert."* -> Prism suggests a specialized agent.
*   *"Create a marketing team for my new shoe brand."* -> Prism suggests a group containing a Trend Hunter, Copywriter, and Designer.

---

## 4. Passive Group Protocol

In traditional group chats, bots talk over each other. In Scatter AI, agents utilize a **Strict Passive Protocol**.

*   **The Void**: Agents in a group are silent by default.
*   **The Trigger**: Agents only activate when **@Mentioned** (e.g., `@Coder fix this bug`).
*   **The Result**: You control the flow of the meeting. You are the conductor; they are the orchestra.

---

## 5. The AI Resume Stack

Scatter AI comes pre-loaded with profiles for the world's best open and closed-source models.

| Model | Provider | Best For |
| :--- | :--- | :--- |
| **Gemini 2.0 Flash** | Google | Orchestration, Speed, Multimodal |
| **Gemini 3.0 Pro** | Google | Complex Analysis, Coding |
| **Claude 3.5 Sonnet** | Anthropic | Human-like Writing, Nuance |
| **DeepSeek R1** | DeepSeek | Chain-of-Thought Reasoning, Math |
| **Llama 3.3 70B** | Meta (Groq) | High Speed, General Chat |
| **Qwen 2.5 Coder** | Alibaba | Syntax generation, Refactoring |

---

## 6. Optimization & Tech Stack

*   **Frontend**: React 19, TypeScript, Vite.
*   **State Management**: Custom React Hooks + IndexedDB (`idb` wrapper).
*   **Styling**: TailwindCSS (Deep Void Theme).
*   **Performance**:
    *   Heavy logic offloaded to `useScatter` hook.
    *   Memoized components for chat rendering.
    *   Passive agent protocol reduces unnecessary API calls.

---

## 7. Troubleshooting

**Issue: "Failed to fetch"**
*   Check your internet connection.
*   Ensure your `.env` file keys are valid.
*   Check if you have run out of credits on OpenRouter or Groq.

**Issue: Agents not replying in Group**
*   Remember the **Passive Protocol**. You must tag them (e.g., `@AgentName`) to trigger a response.

**Issue: Data missing after refresh**
*   Scatter AI uses IndexedDB. Ensure you are not using "Incognito Mode" which may clear storage on close.

---

**Scatter AI** - *Refracting Intelligence.*
