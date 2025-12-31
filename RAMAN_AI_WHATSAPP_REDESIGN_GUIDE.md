# Raman AI → WhatsApp-Style Redesign: VSCode Chat Guide

## 🎯 Overview

This document provides copy-paste prompts for VSCode chat (Claude Code, Cursor, etc.) to redesign Raman AI with a WhatsApp-inspired interface where AI models replace human interactions.

---

## 📋 Quick Architecture Reference

```
CURRENT RAMAN AI ARCHITECTURE
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ┌──────────┐     ┌──────────┐     ┌────────────────────┐       │
│  │  React   │ ──▶ │  Lambda  │ ──▶ │  AWS Bedrock       │       │
│  │ Frontend │     │   API    │     │  (Claude, Titan,   │       │
│  │ (Amplify)│     │          │     │   Jurassic, etc.)  │       │
│  └──────────┘     └──────────┘     └────────────────────────────│
│       │                                                         │
│       ▼                                                         │
│  ┌──────────────────────────────────────┐                       │
│  │ IndexedDB (Local Storage)            │                       │
│  │ - Agents/Employees                   │                       │
│  │ - Chat History                       │                       │
│  │ - Groups                             │                       │
│  └──────────────────────────────────────┘                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

TARGET: WHATSAPP-STYLE ARCHITECTURE
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ┌────────────────┐  ┌────────────────┐  ┌─────────────────┐    │
│  │  Chat List     │  │  Chat Window   │  │  AI Models      │    │
│  │  (Contacts)    │──│  (Messages)    │──│  (Auto-Reply)   │    │
│  │  - AI Agents   │  │  - Bubbles     │  │  - Bedrock      │    │
│  │  - Groups      │  │  - Status      │  │  - Prism Route  │    │
│  └────────────────┘  └────────────────┘  └─────────────────┘    │
│                                                                 │
│  KEY CHANGES:                                                   │
│  • WhatsApp-style 3-column layout                               │
│  • Green color scheme with chat bubbles                         │
│  • AI agents appear as "contacts"                               │
│  • Real-time typing indicators                                  │
│  • Message status (sent/delivered/read)                         │
│  • AI replaces human in all interactions                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 PHASE 1: Core Layout Transformation

### Prompt 1.1 - Main Layout Structure
```
Redesign the main App.tsx layout to follow WhatsApp Web's 3-panel structure:

Current: Single chat view with sidebar
Target: WhatsApp-style with:
- Left Panel (320px): Chat list showing AI agents as contacts
- Middle Panel (flex): Active chat conversation
- Right Panel (optional, 340px): Contact/Agent info panel

Keep all existing imports and hooks (useScatter, etc.) but restructure JSX.

Theme colors:
- Primary green: #25D366 (WhatsApp green)
- Dark header: #202C33
- Chat background: #0B141A with subtle pattern
- Sent message: #005C4B
- Received message: #202C33

Update the className structure to use this WhatsApp-inspired design system.
Preserve all existing functionality - just change the visual layout.
```

### Prompt 1.2 - Chat List Component
```
Create a new component: components/ChatList.tsx

This replaces the current sidebar with a WhatsApp-style contact list:

interface ChatListProps {
  agents: Agent[];
  groups: Group[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
}

Features:
1. Search bar at top (like WhatsApp)
2. Each "contact" shows:
   - Avatar (use agent's model icon or a colored circle with initials)
   - Name (agent name or "Prism" for orchestrator)
   - Last message preview (truncated)
   - Timestamp of last message
   - Unread count badge (if any)
3. "New Chat" button that opens agent selection
4. Groups section (like WhatsApp groups)

Styling:
- Dark theme (#111B21 background)
- Hover state: #202C33
- Active state: #2A3942
- Text: #E9EDEF for names, #8696A0 for previews
- Green accents for online status dots
```

### Prompt 1.3 - Message Bubble Component
```
Redesign components/Message.tsx to use WhatsApp-style message bubbles:

Changes needed:
1. User messages: 
   - Align right
   - Green background (#005C4B)
   - Rounded corners (8px, with tail on bottom-right)
   - White text

2. AI/Agent messages:
   - Align left  
   - Dark background (#202C33)
   - Rounded corners (8px, with tail on bottom-left)
   - Show agent name above message in group chats
   - Agent avatar on left side

3. Message metadata:
   - Timestamp (right-aligned, small, gray)
   - Status icons (✓ sent, ✓✓ delivered, blue ✓✓ read)
   - Show "thinking..." with animated dots when AI is processing

4. Special message types:
   - System messages: centered, gray background, smaller text
   - Code blocks: dark background with syntax highlighting
   - Links: preview cards (like WhatsApp link previews)

Add the characteristic "tail" shape using CSS ::before pseudo-elements.
```

---

## 🚀 PHASE 2: WhatsApp Workflow Integration

### Prompt 2.1 - Input Bar Redesign
```
Redesign components/InputBar.tsx to match WhatsApp:

Layout (left to right):
1. Emoji button (optional, can be placeholder)
2. Attachment button (paperclip icon)
3. Text input field (auto-expanding textarea)
4. Voice/Send button (mic when empty, send arrow when text present)

Styling:
- Container: #202C33 background, rounded-full
- Input: transparent background, #E9EDEF text
- Icons: #8696A0, hover #E9EDEF
- Send button: #00A884 background when active

Behavior:
- Enter sends message (Shift+Enter for newline)
- @ mention detection (existing functionality)
- Show mention dropdown above input (dark styled)
- Auto-resize input as user types (max 4 lines before scroll)

Keep the existing onSubmit, isLoading, and mentionCandidates props.
```

### Prompt 2.2 - Typing Indicator
```
Create a new component: components/TypingIndicator.tsx

This shows when an AI agent is "typing" (processing):

interface TypingIndicatorProps {
  agentName: string;
  agentAvatar?: string;
}

Visual:
- Small bubble on left side (like received message position)
- Agent avatar
- Three animated dots (bounce animation)
- Agent name below: "Claude is typing..."

Animation:
- Dots bounce sequentially (like WhatsApp)
- Use CSS keyframes, no JS animation libraries
- Subtle fade in/out for the whole indicator

This replaces the current LoadingSpinner in chat context.
```

### Prompt 2.3 - Chat Header Component  
```
Create a new component: components/ChatHeader.tsx

WhatsApp-style chat header when viewing a conversation:

interface ChatHeaderProps {
  agent: Agent | null;
  group: Group | null;
  onBack?: () => void; // For mobile
  onViewInfo: () => void;
}

Layout:
1. Back arrow (mobile only)
2. Avatar (40px)
3. Name and status area:
   - Agent/Group name (bold)
   - Status: "online" / "last seen today at 3:45 PM" / "3 participants"
4. Action buttons (right side):
   - Video call icon (disabled, grayed)
   - Voice call icon (disabled, grayed)  
   - More options (three dots menu)

Styling:
- Background: #202C33
- Height: 60px
- Subtle bottom border
- Click on avatar/name opens info panel
```

---

## 🚀 PHASE 3: AI Model Integration as "Contacts"

### Prompt 3.1 - Agent as Contact System
```
Modify the agent/employee system to work like WhatsApp contacts:

Update types.ts:
- Add 'lastSeen: number' to Agent type
- Add 'status: "online" | "offline" | "busy"' to Agent type
- Add 'statusMessage?: string' (like WhatsApp bio)

Update hooks/useScatter.ts:
1. When app loads, set all agents to "online" 
2. When an agent is processing, set status to "busy"
3. After response, set back to "online"
4. Track "lastSeen" as timestamp of last interaction

Update the ChatList to show:
- Green dot for "online" agents
- Gray dot for "offline" 
- Clock icon for "busy" (processing)

This makes AI agents feel like real WhatsApp contacts.
```

### Prompt 3.2 - Prism as Primary Contact
```
Make Prism (the orchestrator) the "primary contact" like a support bot:

In constants.ts or a new file, define PRISM_CONTACT:

export const PRISM_CONTACT: Agent = {
  id: 'prism-orchestrator',
  name: 'Prism',
  role: 'AI Assistant',
  type: 'agent',
  model: 'gemini-2.0-flash', // or your preferred orchestrator model
  status: 'online',
  statusMessage: 'Ask me anything, I'll route to the right specialist',
  config: {
    systemInstruction: `You are Prism, the intelligent orchestrator...`,
    temperature: 0.7,
    maxTokens: 2048
  }
};

Behavior:
- Prism is always first in the chat list (pinned)
- Has a special icon (prism/rainbow spectrum)
- When user sends a message to Prism:
  - Simple queries: Prism answers directly
  - Complex queries: Prism mentions which specialist will help, then routes
- Prism can "introduce" other agents by suggesting them
```

### Prompt 3.3 - Auto-Reply System (AI Replacing Human)
```
Implement an auto-reply system so AI handles all interactions:

Create a new file: services/autoReplyService.ts

Functions:
1. analyzeIntent(message: string): Promise<{
     complexity: 'simple' | 'moderate' | 'complex';
     suggestedAgent: string | null;
     canAutoReply: boolean;
   }>

2. generateAutoReply(
     message: string, 
     agent: Agent,
     context: Message[]
   ): Promise<string>

3. shouldEscalate(
     message: string,
     conversationHistory: Message[]
   ): boolean

Integration in useScatter.ts handleSendMessage:
1. When user sends message, first analyze intent
2. If simple and current agent can handle → auto-reply
3. If complex, route to appropriate specialist
4. If needs multiple specialists → create "council" response
5. Never require human intervention (AI handles everything)

Add to types.ts:
- 'autoReply: boolean' flag for agents
- 'specialties: string[]' for routing logic
```

---

## 🚀 PHASE 4: Advanced WhatsApp Features

### Prompt 4.1 - Message Status System
```
Implement WhatsApp-style message status indicators:

Update types.ts Message interface:
- Add 'status: "sending" | "sent" | "delivered" | "read" | "error"'

Update Message.tsx to show:
- Single gray check (✓) for "sent"
- Double gray check (✓✓) for "delivered"  
- Double blue check (✓✓) for "read"
- Clock icon for "sending"
- Red exclamation for "error"

Update useScatter.ts:
1. On send: status = "sending"
2. After API call initiated: status = "sent"
3. When AI starts processing: status = "delivered"
4. When AI responds: mark previous user message as "read"

CSS for checkmarks:
- Use Lucide icons or SVG
- Blue color: #53BDEB
- Gray color: #8696A0
```

### Prompt 4.2 - Group Chat UI
```
Update the group chat experience to match WhatsApp groups:

Changes to ChatInterface.tsx for groups:
1. Show agent avatar + name above each message
2. Different color for each agent's name (cycle through palette)
3. Group info shows all "participants" (AI agents in group)

Group header shows:
- Group name
- "You, Claude, Llama, DeepSeek" (participant names)
- Group icon (can be generated or use placeholder)

@mention in groups:
- Typing @ shows dropdown of agents
- @all mentions everyone (triggers council response)
- Mentioned agent name is highlighted in message

Group creation modal:
- Select agents to add
- Set group name and description
- Choose "orchestration mode":
  - Sequential (one responds at a time)
  - Council (all respond, Prism synthesizes)
  - Specialist (route to most relevant)
```

### Prompt 4.3 - Chat Background & Themes
```
Add WhatsApp-style customizable chat backgrounds:

Create: components/ChatBackground.tsx

Options:
1. Default WhatsApp doodle pattern (create SVG pattern)
2. Solid colors (dark: #0B141A, light: #E5DDD5)
3. Custom image upload (stored in IndexedDB)

Implementation:
- Use CSS background-image with repeating pattern
- Subtle opacity so messages are readable
- Pattern should be very faint (5-10% opacity)

Create the default doodle pattern as an SVG with:
- Chat bubble outlines
- Phone icons
- Clock icons  
- Document icons
- Very light stroke (#FFFFFF at 3-5% opacity on dark)

Add to settings/preferences:
- Background selector
- Chat bubble style (rounded, square, etc.)
- Text size options
```

---

## 🚀 PHASE 5: Mobile Responsiveness

### Prompt 5.1 - Responsive Layout
```
Make the WhatsApp layout fully responsive:

Breakpoints:
- Desktop (>1024px): 3-panel layout
- Tablet (768-1024px): 2-panel, info panel hidden by default
- Mobile (<768px): Single panel with navigation

Mobile behavior:
1. Show only chat list by default
2. Clicking chat slides to chat view (full screen)
3. Back button in header returns to list
4. Swipe gestures (optional, nice to have)

Use Tailwind classes:
- lg:flex for desktop panels
- Hidden states for mobile panels
- Slide animations for panel transitions

Update App.tsx with responsive state:
- const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');
- Conditional rendering based on screen size
```

---

## 📝 SINGLE COMPREHENSIVE PROMPT

If you want to give everything at once, here's a condensed mega-prompt:

```
Completely redesign Raman AI with a WhatsApp Web-inspired interface. Here's the vision:

## Visual Design
- WhatsApp color scheme: #25D366 (green), #202C33 (dark), #0B141A (background)
- 3-panel layout: Chat list | Chat window | Info panel
- Message bubbles with tails (green for user, dark for AI)
- Message status (✓, ✓✓, blue ✓✓)
- Typing indicators with bouncing dots
- WhatsApp-style chat list with avatars, last message, timestamps

## Core Changes

1. **Layout (App.tsx)**
   - Left sidebar: Chat list (320px)
   - Center: Active chat (flex-1)
   - Right: Agent info (340px, optional)

2. **Components to Create/Modify**
   - ChatList.tsx: WhatsApp-style contact list
   - ChatHeader.tsx: Avatar, name, status, action buttons
   - Message.tsx: Bubble style with tails, status icons
   - InputBar.tsx: Emoji | Attach | Input | Send layout
   - TypingIndicator.tsx: Bouncing dots animation

3. **AI as Contacts**
   - Each AI agent appears as a "contact"
   - Status: online/busy indicators
   - Prism is primary contact (pinned at top)
   - AI handles ALL interactions (no human needed)

4. **Workflow**
   - Messages show sending/sent/delivered/read status
   - Typing indicator when AI processes
   - Auto-routing to appropriate AI specialists
   - Group chats with multiple AI agents

Keep all existing Bedrock integration, IndexedDB storage, and authentication.
Just transform the UI/UX to WhatsApp style.

Start with the main layout changes in App.tsx, then proceed component by component.
```

---

## 🎨 Design Assets Reference

### Color Palette
```css
:root {
  /* WhatsApp Dark Theme */
  --wa-bg-primary: #0B141A;
  --wa-bg-secondary: #111B21;
  --wa-bg-header: #202C33;
  --wa-bg-message-out: #005C4B;
  --wa-bg-message-in: #202C33;
  --wa-bg-input: #2A3942;
  --wa-bg-hover: #202C33;
  --wa-bg-active: #2A3942;
  
  /* Text Colors */
  --wa-text-primary: #E9EDEF;
  --wa-text-secondary: #8696A0;
  --wa-text-muted: #667781;
  
  /* Accent Colors */
  --wa-green: #25D366;
  --wa-green-dark: #00A884;
  --wa-blue-check: #53BDEB;
  --wa-online: #25D366;
  
  /* Borders */
  --wa-border: #222D34;
  --wa-divider: #2A3942;
}
```

### Icon Requirements
- Back arrow
- Search
- More options (3 dots)
- Attach (paperclip)
- Emoji (smile)
- Microphone
- Send (arrow)
- Check marks (single, double)
- Online status dot
- Group icon

---

## 🔧 Testing Checklist

After each phase, verify:
- [ ] Chat list shows all agents and groups
- [ ] Clicking agent opens chat
- [ ] Messages display with correct styling
- [ ] Send message works (hits Bedrock API)
- [ ] AI response displays correctly
- [ ] Typing indicator shows during processing
- [ ] Message status updates
- [ ] @mentions work in groups
- [ ] Responsive on mobile
- [ ] Theme colors are consistent

---

## 💡 Tips for VSCode Chat

1. **Work in phases** - Don't try to do everything at once
2. **Keep context** - Reference existing files by name
3. **Test frequently** - After each component change
4. **Version control** - Commit after each working phase
5. **Be specific** - Include exact file paths and function names

Good luck with your vibe coding session! 🚀
