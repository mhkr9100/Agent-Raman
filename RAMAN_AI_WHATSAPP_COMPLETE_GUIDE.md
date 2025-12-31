# Raman AI → Complete WhatsApp Clone: VSCode Vibe Coding Guide

## 🎯 Interface Analysis from Screenshot

Based on the WhatsApp screenshot, here's the complete structure to replicate:

```
WHATSAPP LAYOUT BREAKDOWN
═══════════════════════════════════════════════════════════════════════════

┌──────┬─────────────────────────────┬────────────────────────────────────┐
│ NAV  │      LEFT SIDEBAR           │         CHAT AREA                  │
│ BAR  │      (~400px)               │         (flex-1)                   │
│      │                             │                                    │
│ 🔔10 │ ┌─────────────────────────┐ │ ┌────────────────────────────────┐ │
│      │ │ "WhatsApp"    [+] [⋮]  │ │ │ [Avatar] Team Raman    [📹][🔍][⋮]│
│ 🕐   │ └─────────────────────────┘ │ │ Bad, Tarun@Moveworth, You      │ │
│      │ ┌─────────────────────────┐ │ └────────────────────────────────┘ │
│ 💬   │ │ 🔍 Ask Meta AI or Search│ │                                    │
│      │ └─────────────────────────┘ │ ┌────────────────────────────────┐ │
│ 👥   │                             │ │                                │ │
│      │ [All][Unread][Favs][Groups] │ │    MESSAGES AREA               │ │
│      │                             │ │    (scrollable)                │ │
│ ●    │ ┌─────────────────────────┐ │ │                                │ │
│      │ │ 🔔 Notifications off    │ │ │  - Green bubbles (sent)       │ │
│      │ │    Turn on              │ │ │  - Gray bubbles (received)    │ │
│ ⚙️   │ └─────────────────────────┘ │ │  - Date separators            │ │
│      │                             │ │  - Event cards                │ │
│ 📺   │ ┌─────────────────────────┐ │ │  - Reactions (👍)             │ │
│      │ │ [Avatar] Contact Name   │ │ │  - Read receipts (✓✓)        │ │
│ ⚙️   │ │ Last message... 12:16PM│ │ │                                │ │
│      │ │              🔇 [1]     │ │ └────────────────────────────────┘ │
│ 👤   │ └─────────────────────────┘ │                                    │
│      │         (repeat)            │ ┌────────────────────────────────┐ │
└──────┴─────────────────────────────┤ │ [+] [😊] Type a message   [🎤] │ │
                                     │ └────────────────────────────────┘ │
                                     └────────────────────────────────────┘
```

---

## 🚀 PHASE 1: Navigation Bar (Far Left)

### Prompt 1.1 - Left Navigation Rail
```
Create a new component: components/NavigationRail.tsx

This is the far-left vertical navigation bar (like WhatsApp's):

Width: 64px
Background: #1F2C34 (slightly lighter than main bg)
Position: Fixed left

Icons from top to bottom:
1. Chat icon with notification badge (red circle with number)
2. Status/Stories icon (circle with dashed border)
3. Channels icon (megaphone/broadcast)
4. Communities icon (group of people)
5. SPACER (flex-grow)
6. Settings gear icon
7. Starred messages icon
8. Settings icon (duplicate at bottom)
9. Profile avatar (current user)

Each icon:
- 24px size
- #AEBAC1 default color
- #00A884 when active (WhatsApp green)
- Hover: #E9EDEF
- Active indicator: green dot or left border

interface NavigationRailProps {
  activeTab: 'chats' | 'status' | 'channels' | 'communities';
  onTabChange: (tab: string) => void;
  unreadCount: number;
  userAvatar?: string;
}

The "BETA" text and small labels should appear next to some icons.
```

---

## 🚀 PHASE 2: Left Sidebar (Chat List Area)

### Prompt 2.1 - Sidebar Header
```
Create component: components/SidebarHeader.tsx

The header contains:
1. App title "WhatsApp" (we'll use "Raman AI") - bold, white, 20px
2. Right side icons:
   - New chat/group icon (rectangle with +)
   - More options (three vertical dots menu)

Styling:
- Background: #111B21
- Height: 60px
- Padding: 16px
- Border-bottom: 1px solid #222D34

The three-dot menu should open a dropdown with:
- New group
- New community  
- Starred messages
- Select chats
- Settings
- Log out

interface SidebarHeaderProps {
  onNewChat: () => void;
  onNewGroup: () => void;
  onSettings: () => void;
}
```

### Prompt 2.2 - Search Bar with AI
```
Create component: components/SearchBar.tsx

WhatsApp-style search with "Ask Meta AI" integrated:

Visual:
- Container: #202C33 background, rounded-lg (8px)
- Height: 40px
- Padding: 0 12px
- Margin: 8px 12px

Contents:
- Search icon (🔍) on left, #8696A0
- Placeholder: "Ask Meta AI or Search" (for us: "Ask Prism or Search")
- Clear button (X) when text present

Behavior:
- Empty: shows placeholder
- Typing: filters chat list
- If message starts with "/" or "ask": routes to Prism AI
- Focus state: subtle green border

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onAskAI: (query: string) => void;
}
```

### Prompt 2.3 - Filter Tabs
```
Create component: components/FilterTabs.tsx

Horizontal tab bar below search:

Tabs: [All] [Unread] [Favorites] [Groups]

Styling:
- Container: horizontal scroll, no scrollbar visible
- Each tab:
  - Pill shape (rounded-full)
  - Padding: 6px 14px
  - Font: 13px, medium weight
  
- Inactive: 
  - Background: transparent
  - Border: 1px solid #3B4A54
  - Text: #8696A0
  
- Active:
  - Background: #00A884 (green)
  - Border: none
  - Text: #111B21 (dark)

- Hover (inactive): Background #202C33

interface FilterTabsProps {
  activeFilter: 'all' | 'unread' | 'favorites' | 'groups';
  onFilterChange: (filter: string) => void;
  counts: {
    unread: number;
    favorites: number;
    groups: number;
  };
}
```

### Prompt 2.4 - Notification Banner
```
Create component: components/NotificationBanner.tsx

The dismissible notification banner:

Visual:
- Background: #182229
- Border: 1px solid #2A3942
- Rounded corners
- Margin: 8px 12px
- Padding: 12px

Contents:
- Left: Bell icon with slash (🔕) - notifications off icon
- Middle: 
  - "Message notifications are off." (white text)
  - "Turn on" (green text, clickable)
- Right: X button to dismiss

interface NotificationBannerProps {
  onTurnOn: () => void;
  onDismiss: () => void;
}
```

### Prompt 2.5 - Chat List Item
```
Create component: components/ChatListItem.tsx

This is the most important component - each chat/contact in the list:

interface ChatListItemProps {
  id: string;
  type: 'contact' | 'group';
  name: string;
  avatar: string;
  lastMessage: {
    text: string;
    sender?: string; // For groups: "You:", "John:"
    timestamp: string; // "12:16 PM" or "Thursday"
    type: 'text' | 'photo' | 'video' | 'sticker' | 'voice' | 'document';
  };
  unreadCount: number;
  isMuted: boolean;
  isPinned: boolean;
  isOnline?: boolean; // For contacts
  isActive: boolean;
  onClick: () => void;
}

Layout:
┌────────────────────────────────────────────────────────┐
│ [Avatar]  Name                              Thursday   │
│    ●      Last message preview...        🔇    [1]    │
└────────────────────────────────────────────────────────┘

Avatar (left):
- 50px circle
- For groups: group icon or custom image
- For contacts: profile photo or initials
- Online indicator: small green dot bottom-right

Content (middle):
- Name: bold, white, 16px, truncate
- Last message: gray, 14px, truncate
  - Prefix with sender name in groups
  - Show icon for media types (📷 Photo, 🎥 Video, etc.)

Right side:
- Timestamp: green if unread, gray otherwise, 12px
- Below timestamp:
  - Mute icon (🔇) if muted
  - Unread badge (green circle with number)
  - Pin icon if pinned

States:
- Default: #111B21 background
- Hover: #202C33
- Active/Selected: #2A3942

Add subtle animation on hover (scale avatar slightly).
```

### Prompt 2.6 - Complete Chat List
```
Create component: components/ChatList.tsx

Container for all chat items with:

1. Virtualized scrolling (for performance with many chats)
2. Pull-to-refresh gesture (optional)
3. Sorted by:
   - Pinned chats first
   - Then by last message timestamp (newest first)

interface ChatListProps {
  chats: ChatItem[];
  activeFilter: string;
  searchQuery: string;
  activeChatId: string | null;
  onChatSelect: (id: string) => void;
}

Filter logic:
- "all": show everything
- "unread": unreadCount > 0
- "favorites": isFavorite === true  
- "groups": type === 'group'

Search logic:
- Filter by name (case insensitive)
- Filter by last message content

Empty states:
- No chats: "No conversations yet"
- No search results: "No chats found"
- No unread: "All caught up! ✓"
```

---

## 🚀 PHASE 3: Chat Area (Center Panel)

### Prompt 3.1 - Chat Header
```
Create component: components/ChatHeader.tsx

The header when viewing a conversation:

interface ChatHeaderProps {
  chat: {
    id: string;
    type: 'contact' | 'group';
    name: string;
    avatar: string;
    status?: string; // "online", "last seen today at 12:35 PM"
    participants?: string[]; // For groups: "Bad, Tarun@Moveworth, You"
  };
  onBack?: () => void; // Mobile only
  onVideoCall: () => void;
  onSearch: () => void;
  onMenu: () => void;
  onProfileClick: () => void;
}

Layout:
┌──────────────────────────────────────────────────────────────┐
│ [Avatar] Name                              [📹▼] [🔍] [⋮]    │
│          Status/Participants                                 │
└──────────────────────────────────────────────────────────────┘

Left section (clickable - opens profile):
- Avatar: 40px circle
- Name: bold, white, 16px
- Subtitle: gray, 13px
  - Contacts: "online" (green) or "last seen..."
  - Groups: participant names, truncated

Right section icons:
- Video call: with dropdown arrow (disabled for AI - show tooltip "AI cannot video call")
- Search: magnifying glass (searches in chat)
- Menu: three dots
  - Contact info / Group info
  - Select messages
  - Close chat
  - Mute notifications
  - Clear chat
  - Delete chat
  - Report / Block (contacts only)

Background: #202C33
Height: 60px
Click on avatar/name area opens right panel (profile)
```

### Prompt 3.2 - Chat Background
```
Create component: components/ChatBackground.tsx

WhatsApp's iconic doodle pattern background:

Create an SVG pattern with these elements (very subtle, ~5% opacity):
- Chat bubbles
- Phones
- Clocks
- @ symbols
- Emojis outlines
- Document icons
- Location pins
- Microphone
- Camera

Base color: #0B141A
Pattern color: #1A2329 (slightly lighter)

The pattern should:
- Tile seamlessly
- Be very subtle (not distracting)
- Cover entire chat area

Export as:
1. Inline SVG component
2. CSS background-image option
3. Option to disable (solid color fallback)
```

### Prompt 3.3 - Message Components
```
Create these message-related components:

1. components/messages/TextMessage.tsx
2. components/messages/ImageMessage.tsx
3. components/messages/EventCard.tsx
4. components/messages/DateSeparator.tsx
5. components/messages/SystemMessage.tsx

--- TextMessage.tsx ---
interface TextMessageProps {
  id: string;
  content: string;
  timestamp: string; // "12:26 PM"
  isOutgoing: boolean; // true = sent by user (green), false = received (gray)
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'error';
  sender?: { name: string; color: string }; // For groups
  replyTo?: { name: string; text: string }; // If replying to message
  reactions?: { emoji: string; count: number }[];
  isEdited?: boolean;
}

Outgoing (right-aligned, green):
- Background: #005C4B
- Tail on bottom-right
- Show status: ✓ (sent), ✓✓ (delivered), ✓✓ blue (read)
- "Edited" label if edited

Incoming (left-aligned, dark):
- Background: #202C33  
- Tail on bottom-left
- Show sender name (colored) in groups
- No status icons

Both:
- Rounded corners (8px), except corner with tail
- Max-width: 65%
- Timestamp: small, right-aligned, inside bubble
- Reactions appear below bubble

--- DateSeparator.tsx ---
Centered pill showing date:
- "Thursday", "12/24/2025", "Today"
- Background: #182229
- Text: #8696A0, 12px
- Padding: 6px 16px
- Rounded-full

--- EventCard.tsx ---
For calendar events (like "Raman AI - Wed" in screenshot):
- Distinct card design
- Shows: event name, date/time, attendees, status
- "Event canceled" banner if applicable
- Green accent for event icon

--- SystemMessage.tsx ---
For system notifications:
- "You updated Raman AI - Wed"
- "You canceled Raman AI - Wed"  
- Centered, gray text, no bubble
```

### Prompt 3.4 - Message Input Bar
```
Create component: components/MessageInput.tsx

The bottom input area:

interface MessageInputProps {
  onSend: (message: string, attachments?: File[]) => void;
  onAttachment: () => void;
  onEmoji: () => void;
  onVoice: () => void;
  isLoading: boolean;
  replyingTo?: Message;
  onCancelReply: () => void;
}

Layout:
┌────────────────────────────────────────────────────────────┐
│ [+]  [😊]  | Type a message                        |  [🎤] │
└────────────────────────────────────────────────────────────┘

Components:
1. Plus button (+): Opens attachment menu
   - Document
   - Photos & Videos  
   - Camera
   - Contact
   - Location
   - Poll

2. Emoji button (😊): Opens emoji picker
   - Grid of emojis
   - Categories
   - Search
   - Recent

3. Input field:
   - Background: #2A3942
   - Placeholder: "Type a message"
   - Auto-resize (up to 5 lines)
   - Support pasting images

4. Voice/Send button:
   - Shows microphone (🎤) when input empty
   - Shows send arrow (➤) when text present
   - Send: green background (#00A884)

Reply preview:
- If replying, show above input:
  ┌─────────────────────────────────────┐
  │ ┃ Replying to John              [X] │
  │ ┃ Original message text...          │
  └─────────────────────────────────────┘

Container:
- Background: #202C33
- Padding: 8px 16px
- Border-top: 1px solid #2A3942
```

---

## 🚀 PHASE 4: Right Panel (Contact/Group Profile)

### Prompt 4.1 - Contact Profile Panel
```
Create component: components/ContactProfile.tsx

Slides in from right when clicking contact header:

interface ContactProfileProps {
  contact: Agent;
  onClose: () => void;
  onEdit: () => void;
  sharedMedia: MediaItem[];
  onViewAllMedia: () => void;
}

Sections (scrollable):

1. HEADER
   - Close button (X) top-left
   - Large avatar (200px) centered
   - Name (large, bold)
   - "About" / role / status message
   - Online status

2. ABOUT SECTION
   - Label: "About" (gray)
   - Content: agent's description/system prompt preview

3. MEDIA, LINKS, DOCS
   - Horizontal tabs: [Media] [Links] [Docs]
   - Grid of recent items (3 columns)
   - Show count: "42 >"
   - Click opens full media view

4. STARRED MESSAGES
   - "Starred messages" with chevron
   - Click to view all starred in chat

5. MUTE NOTIFICATIONS  
   - Toggle switch
   - Options: 8 hours, 1 week, Always

6. DISAPPEARING MESSAGES
   - Current setting display
   - Click to change

7. ENCRYPTION
   - Lock icon + "Messages are end-to-end encrypted"

8. GROUPS IN COMMON (for contacts)
   - List shared groups

9. DANGER ZONE
   - Block [contact name]
   - Report [contact name]
   - Delete chat

Background: #111B21
Width: 420px
Slide animation from right
```

### Prompt 4.2 - Group Profile Panel
```
Create component: components/GroupProfile.tsx

Similar to contact but with group-specific sections:

interface GroupProfileProps {
  group: Group;
  members: Agent[];
  onClose: () => void;
  onEditGroup: () => void;
  onAddParticipant: () => void;
  sharedMedia: MediaItem[];
}

Sections:

1. HEADER
   - Group avatar (200px)
   - Group name (editable)
   - Created by, creation date
   - Description

2. MEDIA, LINKS, DOCS
   - Same as contact profile

3. MEMBERS
   - "{count} participants"
   - "Add participant" button
   - List of members:
     - Avatar, name, role (admin badge)
     - "You" label for current user
     - Click member → view their profile

4. GROUP SETTINGS
   - Edit group info (admin only)
   - Group permissions
   - Disappearing messages

5. EXIT GROUP
   - "Exit group" in red
   - "Report group"
```

### Prompt 4.3 - Media Gallery View
```
Create component: components/MediaGallery.tsx

Full-screen media browser:

interface MediaGalleryProps {
  chatId: string;
  initialTab: 'media' | 'links' | 'docs';
  onClose: () => void;
}

Tabs: [Media] [Links] [Docs]

MEDIA TAB:
- Grid layout (4 columns)
- Thumbnail images/video previews
- Click to open full-screen viewer
- Date section headers

LINKS TAB:
- List of shared links
- Preview card with:
  - Site favicon
  - Page title
  - URL
  - Preview image if available

DOCS TAB:
- List of documents
- File icon based on type
- File name, size, date
- Click to download/open

Header:
- Back button
- Title: "Media, links and docs"
- Search icon
```

---

## 🚀 PHASE 5: AI Integration (Replacing Human Interactions)

### Prompt 5.1 - AI Agent as Contact
```
Update the Agent type and create AI-specific behaviors:

// types.ts additions
interface AIAgent extends Agent {
  aiConfig: {
    modelId: string; // Bedrock model ID
    systemPrompt: string;
    temperature: number;
    maxTokens: number;
    specialties: string[];
    responseStyle: 'concise' | 'detailed' | 'casual' | 'formal';
  };
  behavior: {
    autoReply: boolean;
    typingDelay: number; // ms to simulate typing
    readDelay: number; // ms before marking as "read"
    onlineSchedule?: { start: string; end: string }; // Work hours
  };
  stats: {
    totalMessages: number;
    avgResponseTime: number;
    satisfactionScore: number;
  };
}

When user sends message to AI contact:
1. Show "sending" status on user message
2. After 500ms, show "delivered" status
3. After 1000ms, show "read" status (blue checks)
4. Show "[Agent] is typing..." indicator
5. After AI responds, add message with timestamp
6. AI message appears with typing animation (words appear progressively)
```

### Prompt 5.2 - Prism Orchestrator (Primary AI Contact)
```
Create a special "Prism" contact that acts as the intelligent router:

// constants.ts
export const PRISM_AI: AIAgent = {
  id: 'prism-main',
  name: 'Prism AI',
  type: 'agent',
  role: 'AI Assistant',
  avatar: '/icons/prism.svg', // Rainbow/spectrum icon
  status: 'online',
  statusMessage: 'Your intelligent AI assistant',
  aiConfig: {
    modelId: 'anthropic.claude-3-sonnet', // Or your preferred
    systemPrompt: `You are Prism, an intelligent AI orchestrator...`,
    temperature: 0.7,
    maxTokens: 2048,
    specialties: ['routing', 'general', 'planning'],
    responseStyle: 'casual'
  },
  behavior: {
    autoReply: true,
    typingDelay: 1500,
    readDelay: 500
  }
};

Prism capabilities:
1. Answers general questions directly
2. Routes complex tasks to specialist agents
3. Can create new agent "contacts" on request
4. Manages group conversations
5. Provides summaries of other agent chats
```

### Prompt 5.3 - Auto-Reply System
```
Create service: services/autoReplyService.ts

Handles AI-powered automatic responses:

interface AutoReplyConfig {
  enabled: boolean;
  delay: number;
  useContext: boolean; // Include chat history
  maxContextMessages: number;
}

export async function generateAutoReply(
  agent: AIAgent,
  message: string,
  chatHistory: Message[],
  config: AutoReplyConfig
): Promise<{
  response: string;
  confidence: number;
  shouldEscalate: boolean;
  suggestedAgent?: string;
}> {
  // 1. Build context from chat history
  // 2. Add agent's system prompt
  // 3. Call Bedrock API
  // 4. Analyze response for escalation needs
  // 5. Return structured response
}

Integration with useScatter hook:
- When message sent to AI agent
- Trigger typing indicator
- Call generateAutoReply
- Animate response appearance
- Update message status
```

### Prompt 5.4 - Group AI Interactions
```
Implement AI behavior in group chats:

When user messages a group with AI agents:

1. CHECK MENTIONS
   - If @specific_agent → only that agent responds
   - If @all or @everyone → all agents respond (sequentially)
   - If no mention → check routing rules

2. ROUTING RULES (configurable per group)
   Option A: "Round Robin" - agents take turns
   Option B: "Specialist" - route to most relevant agent
   Option C: "Council" - all respond, Prism synthesizes
   Option D: "Silent" - agents only respond when mentioned

3. RESPONSE ORDER
   - Add small delay between agent responses (500ms-2000ms)
   - Show typing indicator for each
   - Agents can "react" to each other's messages

4. CROSS-TALK
   - Agents can reference other agent's messages
   - "I agree with Claude's analysis..."
   - "Building on what Llama said..."

Update useScatter.ts to handle these scenarios.
```

---

## 🚀 PHASE 6: Additional WhatsApp Features

### Prompt 6.1 - Message Actions
```
Create component: components/MessageActions.tsx

Actions that appear on message hover/long-press:

interface MessageActionsProps {
  message: Message;
  onReply: () => void;
  onReact: (emoji: string) => void;
  onForward: () => void;
  onStar: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onInfo: () => void;
}

Quick reactions bar (appears above message on hover):
[👍] [❤️] [😂] [😮] [😢] [🙏] [+]

Context menu (right-click or long-press):
- Reply
- React
- Forward
- Star
- Copy
- Delete (for own messages only)
- Message info

For AI messages, add:
- "Regenerate" - ask AI to respond again
- "Explain" - ask AI to elaborate
- "Simplify" - ask for simpler explanation
```

### Prompt 6.2 - Status/Stories Feature
```
Create component: components/StatusView.tsx

WhatsApp Status adapted for AI:

For AI Agents, Status could show:
- Model capabilities highlights
- Recent interesting responses
- Usage tips
- "Behind the scenes" of AI reasoning

interface StatusViewProps {
  statuses: Status[];
  onCreateStatus: () => void;
  onViewStatus: (id: string) => void;
}

Visual:
- Circular avatars with colored ring (seen/unseen)
- "My status" at top with + icon
- List below with ring progress indicators

For Raman AI context:
- "My status" → User's preferences/notes
- Agent statuses → Model updates, tips, featured responses
```

### Prompt 6.3 - Search in Chat
```
Create component: components/ChatSearch.tsx

When clicking search icon in chat header:

interface ChatSearchProps {
  chatId: string;
  onClose: () => void;
  onResultClick: (messageId: string) => void;
}

Features:
- Search input replaces header
- Results show in overlay
- Highlight matching text in messages
- Up/Down arrows to navigate results
- Show result count: "5 of 23"
- Date filter option
- Type filter: All, Photos, Links, Documents

For AI chats:
- Also search AI's "knowledge" about the topic
- Option to "Ask AI about this" from search results
```

---

## 📦 COMPLETE FILE STRUCTURE

```
src/
├── components/
│   ├── navigation/
│   │   └── NavigationRail.tsx
│   ├── sidebar/
│   │   ├── SidebarHeader.tsx
│   │   ├── SearchBar.tsx
│   │   ├── FilterTabs.tsx
│   │   ├── NotificationBanner.tsx
│   │   ├── ChatList.tsx
│   │   └── ChatListItem.tsx
│   ├── chat/
│   │   ├── ChatHeader.tsx
│   │   ├── ChatBackground.tsx
│   │   ├── ChatArea.tsx
│   │   └── MessageInput.tsx
│   ├── messages/
│   │   ├── TextMessage.tsx
│   │   ├── ImageMessage.tsx
│   │   ├── EventCard.tsx
│   │   ├── DateSeparator.tsx
│   │   ├── SystemMessage.tsx
│   │   ├── MessageActions.tsx
│   │   └── TypingIndicator.tsx
│   ├── profile/
│   │   ├── ContactProfile.tsx
│   │   ├── GroupProfile.tsx
│   │   └── MediaGallery.tsx
│   ├── modals/
│   │   ├── NewChatModal.tsx
│   │   ├── NewGroupModal.tsx
│   │   ├── EmojiPicker.tsx
│   │   └── AttachmentMenu.tsx
│   └── shared/
│       ├── Avatar.tsx
│       ├── Badge.tsx
│       ├── IconButton.tsx
│       └── Dropdown.tsx
├── services/
│   ├── bedrockService.ts (existing)
│   ├── autoReplyService.ts (new)
│   └── messageService.ts (new)
├── hooks/
│   ├── useScatter.ts (update)
│   ├── useChat.ts (new)
│   └── useAIAgent.ts (new)
├── types/
│   ├── index.ts
│   ├── message.ts
│   ├── agent.ts
│   └── chat.ts
├── constants/
│   ├── theme.ts
│   ├── agents.ts
│   └── icons.ts
└── App.tsx (complete rewrite)
```

---

## 🎨 COMPLETE THEME CONSTANTS

```typescript
// constants/theme.ts

export const WHATSAPP_THEME = {
  colors: {
    // Backgrounds
    bgApp: '#0B141A',
    bgSidebar: '#111B21',
    bgChat: '#0B141A',
    bgHeader: '#202C33',
    bgInput: '#2A3942',
    bgHover: '#202C33',
    bgActive: '#2A3942',
    
    // Message bubbles
    bgOutgoing: '#005C4B',
    bgIncoming: '#202C33',
    bgSystem: '#182229',
    
    // Text
    textPrimary: '#E9EDEF',
    textSecondary: '#8696A0',
    textMuted: '#667781',
    textGreen: '#00A884',
    
    // Accents
    accentGreen: '#00A884',
    accentLightGreen: '#25D366',
    accentBlue: '#53BDEB',
    accentRed: '#EA0038',
    
    // Borders
    border: '#222D34',
    borderLight: '#2A3942',
    
    // Status
    online: '#25D366',
    offline: '#667781',
    unread: '#00A884',
  },
  
  spacing: {
    navWidth: '64px',
    sidebarWidth: '400px',
    profileWidth: '420px',
    headerHeight: '60px',
    inputHeight: '62px',
  },
  
  borderRadius: {
    none: '0',
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
    bubble: '7.5px',
  },
  
  fontSizes: {
    xs: '11px',
    sm: '13px',
    base: '14px',
    lg: '16px',
    xl: '18px',
    xxl: '20px',
  },
};
```

---

## 📋 SINGLE MEGA-PROMPT FOR VSCODE

Copy this entire prompt to get started with the full redesign:

```
I want to completely redesign my Raman AI application to look and function exactly like WhatsApp Web/Desktop, with AI models replacing human contacts.

CURRENT TECH STACK:
- React 19 + TypeScript
- Tailwind CSS
- AWS Bedrock for AI models
- IndexedDB for local storage
- AWS Amplify hosting
- AWS Cognito authentication

TARGET: WhatsApp Web clone where AI agents are "contacts"

LAYOUT STRUCTURE:
1. Left Navigation Rail (64px) - vertical icons
2. Left Sidebar (400px) - chat list, search, filters
3. Center Chat Area (flex) - messages and input
4. Right Profile Panel (420px) - contact/group details

COLOR SCHEME:
- Background: #0B141A, #111B21
- Headers: #202C33
- Outgoing messages: #005C4B (green)
- Incoming messages: #202C33 (dark)
- Accent green: #00A884
- Text: #E9EDEF, #8696A0

FEATURES TO IMPLEMENT:
1. Navigation rail with: Chats, Status, Channels, Communities icons
2. Search bar with "Ask AI" integration
3. Filter tabs: All, Unread, Favorites, Groups
4. Chat list with: avatar, name, last message, time, unread badge, mute icon
5. Chat header with: avatar, name, status, video/search/menu icons
6. WhatsApp doodle pattern background
7. Message bubbles with tails, timestamps, read receipts (✓✓)
8. Date separators, system messages, event cards
9. Input bar: attachment (+), emoji, text input, voice/send button
10. Contact profile panel: avatar, about, media gallery, settings
11. Group profile panel: members, admin controls
12. Typing indicators, reactions, message actions

AI INTEGRATION:
- Each AI model (Claude, Titan, Llama, etc.) appears as a "contact"
- Prism AI is the primary orchestrator contact (always online)
- AI responds automatically with typing simulation
- Message status: sending → sent → delivered → read
- Groups can have multiple AI agents that respond to @mentions
- AI can be configured for auto-reply, response style, specialties

Start by creating the main layout structure in App.tsx, then create each component following the folder structure I specified. Use the WhatsApp theme colors consistently throughout.

Preserve all existing AWS Bedrock integration, authentication, and IndexedDB functionality - just transform the UI to WhatsApp style.
```

---

## 🧪 TESTING CHECKLIST

After implementation, verify each feature:

### Navigation & Layout
- [ ] Navigation rail shows all icons
- [ ] Active icon highlighted green
- [ ] Notification badge shows count
- [ ] Sidebar shows/hides properly
- [ ] Profile panel slides in/out
- [ ] Responsive on different screen sizes

### Chat List
- [ ] Search filters chats correctly
- [ ] Tabs filter as expected
- [ ] Chat items show all info (avatar, name, preview, time)
- [ ] Unread badges display correctly
- [ ] Mute icons show for muted chats
- [ ] Active chat highlighted
- [ ] Sort order correct (pinned first, then by time)

### Chat Area
- [ ] Header shows correct info
- [ ] Background pattern displays
- [ ] Messages aligned correctly (left/right)
- [ ] Message bubbles have tails
- [ ] Timestamps show
- [ ] Read receipts update
- [ ] Date separators appear
- [ ] Scroll to bottom on new message

### Input & Sending
- [ ] Input auto-resizes
- [ ] Emoji picker works
- [ ] Attachment menu opens
- [ ] Send button appears when typing
- [ ] Message sends on Enter
- [ ] Reply preview shows when replying

### AI Integration
- [ ] AI contacts show as online
- [ ] Typing indicator shows when AI processing
- [ ] AI responses appear correctly
- [ ] Message status updates through stages
- [ ] @mentions work in groups
- [ ] Prism routes to specialists correctly

### Profile Panels
- [ ] Contact profile shows all sections
- [ ] Group profile shows members
- [ ] Media gallery loads
- [ ] Edit functions work
- [ ] Close button works

---

Good luck with your vibe coding! 🚀
