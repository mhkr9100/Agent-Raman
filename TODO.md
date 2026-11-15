# Scatter AI - TODO List

## System Cleanup & Refactor (In Progress)
- [x] Restrict Prism to Local Models Only (Llama, Qwen, Gemma)
- [x] Remove System Agents (Strategist, Startup Researcher) - Leaving only Prism
- [x] Update Prism UI: Allow reasoning text + Hide JSON card
- [x] Verify Memory Architecture: Short Term (Context) + Long Term (IndexedDB)
- [x] Update Prism Instruction: Include Reasoning + Check message

## Prism Refactor ✅ COMPLETE
- [x] Prism is ONLY for agent creation/suggestion - no general chat
- [x] Remove all fancy terminology ("Neural Blueprint", "Refractive Orchestrator", etc.)
- [x] Redesign Agent Suggestion Card:
  - Card title: "Agent Suggestion"
  - Agent Name field
  - Brain (model selector dropdown)
  - System Prompt (text display)
  - Tags (array of keywords)
  - Edit button (opens modal with pre-filled details)
  - Add Agent button
- [x] Ensure Prism uses a proper system prompt for agent creation only

## UI Fixes ✅ COMPLETE
- [x] Button color: Changed from green to cyan (#58A6FF) for theme consistency
- [x] Brain dropdown: Added all local models (Qwen, Gemma, Llama)
- [x] JSON leaking: Fixed regex to use `[^]*?` and match 1-2 closing pipes

## System Prompt Structure ✅ COMPLETE
- [x] Prism generates structured prompts with labeled sections:
  - # Role & Objective
  - # Personality & Tone
  - # Context
  - # Instructions
  - # Safety & Boundaries
- [x] Tags include domain-specific keywords

## UI Terminology ✅ COMPLETE
- [x] Use "System Prompt" everywhere (not "Job Description")
- [x] Use "Brain" for model selection (not "Neural", etc.)
- [x] Keep all labels simple and direct

## Completed (Previous)
- [x] Switch Prism to Local Llama 3.2 1B
- [x] Unify "Job Description" to "System Prompt" in Agent Profile
- [x] Fix token usage tracking
