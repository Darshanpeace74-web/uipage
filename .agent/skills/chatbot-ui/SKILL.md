---
name: chatbot-ui
description: >
  Build production-grade, visually distinctive chatbot and conversational UI interfaces. Use this skill whenever the user asks to create, design, or improve a chat interface, messaging UI, AI assistant frontend, customer support bot UI, conversational agent interface, or any component within a chat application (message bubbles, input bars, typing indicators, chat history, sidebars, onboarding flows). Trigger even for partial requests like "make a chat widget", "design a message input box", "build a chatbot UI", "I need a conversational interface", or "style my AI assistant". This skill covers React, HTML/CSS, and vanilla JS implementations. Always use it when chat, messaging, or conversational UI is involved — don't try to wing it from general frontend knowledge alone.
---

# Chatbot UI/UX Skill

A comprehensive guide for building exceptional conversational interfaces. This skill covers design principles, component patterns, interaction design, and implementation best practices for chat and AI agent UIs.

---

## Step 1: Clarify Intent

Before writing any code, understand:

1. **Interface type** — standalone chat app, embedded widget, sidebar panel, full-screen assistant, or a component within a larger app?
2. **Agent persona** — customer support bot, AI assistant, coding agent, conversational search, or general-purpose?
3. **Tech stack** — React (preferred for complex UIs), plain HTML/CSS/JS (for embeds or simple cases)?
4. **Aesthetic direction** — read `references/aesthetics.md` to select a theme that fits the brand/context
5. **Features needed** — check `references/components.md` for the feature checklist

---

## Step 2: Design Decisions

### Choose an Aesthetic Direction

Pick ONE and commit. Read `references/aesthetics.md` for detailed guidance on:
- **Minimal/Ghosted** — near-invisible chrome, content-first
- **Terminal/Hacker** — monospace, dark, raw
- **Soft/Conversational** — rounded, warm, friendly
- **Professional/Enterprise** — structured, neutral, trust-building
- **Futuristic/AI-native** — glow effects, gradients, motion

### Layout Archetypes

| Type | When to use |
|------|-------------|
| Full-screen split | Complex agents with side panels (docs, code, context) |
| Centered column | Clean chat UX, single-focus conversations |
| Floating widget | Embedded assistant, help overlay |
| Sidebar panel | App-integrated assistant (e.g. VS Code-style) |
| Mobile-first stack | Mobile-primary or responsive-first apps |

---

## Step 3: Core Components

Read `references/components.md` for full implementation details on every component. Summary:

### Required Components
- **MessageBubble** — The atomic unit. User vs. assistant styling, timestamps, status indicators
- **ChatInput** — Textarea with auto-resize, send button, keyboard shortcuts, file attach (optional)
- **MessageList** — Scrollable container with auto-scroll-to-bottom, scroll-lock toggle
- **TypingIndicator** — Animated dots or pulse while agent is "thinking"
- **ChatHeader** — Agent name, avatar/icon, status badge, action buttons (clear, minimize, settings)

### Recommended Components
- **ConversationSidebar** — Chat history list, search, new chat button
- **WelcomeScreen** — Onboarding state with suggested prompts
- **ErrorBanner** — Inline error handling with retry
- **StreamingMessage** — Handles token-by-token streaming output
- **ToolCallCard** — Visual representation of tool use / function calls (for AI agents)
- **CodeBlock** — Syntax-highlighted code with copy button
- **FeedbackRow** — 👍👎 thumbs, copy, regenerate actions per message

---

## Step 4: Interaction Design Rules

These rules are **non-negotiable** for quality chatbot UX:

### Scrolling
- Auto-scroll to bottom on new messages — but ONLY if user was already at the bottom
- Show "↓ New messages" pill when user has scrolled up and new messages arrive
- Smooth scroll, not instant jump

### Input Behavior
- `Enter` = send, `Shift+Enter` = newline (document this in placeholder)
- Disable send button while response is streaming
- Show character count if there's a limit
- Clear input immediately on send (optimistic UI)
- Auto-focus input on load and after send

### Message States
- **Sending** — subtle opacity or spinner on user bubble
- **Streaming** — cursor blink at end of assistant message
- **Error** — red indicator + retry button, never silent failure
- **Complete** — show feedback actions (copy, thumbs up/down)

### Timestamps
- Show relative time ("just now", "2m ago") while recent
- Full datetime on hover
- Group messages by day with date dividers

### Empty / Loading States
- Never show a blank white screen — use skeleton loader or welcome screen
- Skeleton should match the shape of real messages

---

## Step 5: Implementation

### For React (preferred for complex UIs)

```jsx
// Core state shape
const [messages, setMessages] = useState([])
const [isStreaming, setIsStreaming] = useState(false)
const [inputValue, setInputValue] = useState('')
const messagesEndRef = useRef(null)
const [isAtBottom, setIsAtBottom] = useState(true)

// Auto-scroll logic
useEffect(() => {
  if (isAtBottom) {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }
}, [messages, isAtBottom])
```

See `references/components.md` for complete React component implementations.

### For HTML/CSS/JS (embeds and widgets)

Use vanilla JS with a single-file structure. Keep it under 500 lines if possible. CSS-in-style-tag, no dependencies unless absolutely needed.

See `references/vanilla.md` for lightweight widget implementations.

---

## Step 6: Styling System

### CSS Variables (always define these)

```css
:root {
  /* Core colors */
  --chat-bg: #0f0f10;
  --surface-1: #1a1a1e;
  --surface-2: #242428;
  --border: rgba(255,255,255,0.08);
  
  /* Message colors */
  --user-bubble-bg: #2563eb;
  --user-bubble-text: #ffffff;
  --assistant-bubble-bg: var(--surface-2);
  --assistant-bubble-text: #e8e8ed;
  
  /* Typography */
  --font-chat: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  
  /* Radii */
  --radius-bubble: 18px;
  --radius-bubble-tail: 4px;
  --radius-input: 24px;
  
  /* Transitions */
  --transition-fast: 120ms ease;
  --transition-base: 200ms ease;
}
```

### Typography Pairings (pick one)
- **Modern**: `Geist` (display) + `Inter` (body)
- **Warm**: `Lora` (display) + `Source Sans` (body)
- **Technical**: `Space Mono` (mono-everything)
- **Premium**: `Playfair Display` + `Crimson Pro`

---

## Step 7: Accessibility Checklist

Before finalizing any implementation, verify:

- [ ] `role="log"` and `aria-live="polite"` on message list
- [ ] `aria-label` on icon-only buttons
- [ ] Focus trap in modal/overlay contexts
- [ ] Keyboard-navigable message actions
- [ ] Sufficient color contrast (4.5:1 minimum)
- [ ] Screen reader announcements for streaming completion
- [ ] No color-only status indicators (use icons + color)

---

## Step 8: Performance Patterns

- **Virtualize** long message lists (100+ messages) using `react-window` or `@tanstack/virtual`
- **Memoize** MessageBubble components — they never change after render
- **Debounce** auto-resize calculations on input
- **Lazy-load** images and attachments in messages
- **Batch** state updates during streaming to avoid excessive re-renders

---

## Reference Files

Read these for deeper implementation detail:

- `references/components.md` — Full component code patterns, props, variants
- `references/aesthetics.md` — Visual themes, color palettes, typography, motion
- `references/vanilla.md` — Lightweight single-file widget implementation
- `references/streaming.md` — Streaming text rendering, token animation, SSE handling
- `references/agent-ui.md` — Tool call cards, thinking indicators, multi-step agent UIs

---

## Quality Bar

A production-ready chatbot UI must:
1. Handle streaming without jank
2. Never lose user input on error
3. Auto-scroll correctly (this is harder than it looks)
4. Look good on mobile (touch targets ≥ 44px)
5. Have a distinctive, memorable aesthetic — not generic SaaS grey
6. Respond to all states: empty, loading, streaming, error, success
