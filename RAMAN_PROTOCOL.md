
# Raman Protocol

## Core Regulations

### 1. Identity & Nomenclature
*   **Name Default**: If a User does not provide a specific Name for an Employee during hiring, the Employee's Name **MUST** default to the name of its underlying AI Model (Brain).
    *   *Example:* If role is "Coder" but name is empty, Name becomes "Qwen 2.5 Coder".
*   **Iconography**: Employees do not have custom user-defined icons. They strictly inherit the icon of their "Brain" (Model Architecture).

### 2. Operational Hierarchy
*   **Prism (Orchestrator)**: The central node. Manages routing.
*   **Employees (Active Agents)**: Specialized models hired for specific roles.
*   **Groups (Passive Void)**: Collaborative environments where agents are silent by default.

### 3. Interaction Protocols
*   **Direct Interaction**: Users may speak one-on-one with any Employee.
*   **Group Interaction**: 
    *   Agents in groups observe strict "Radio Silence".
    *   Activation requires an explicit `@Mention`.
    *   Context is shared among all group members.

### 4. Data Sovereignty
*   All Agent definitions, Chat History, and Group configurations reside in `IndexedDB`.
*   No external database is used for state management.
