# Chatbot UI Aesthetics Reference

## Choosing Your Theme

Match the theme to the product context. NEVER use the default unless explicitly asked — always pick one.

---

## Theme 1: Minimal / Ghosted
**Best for**: Professional tools, productivity apps, developer tools  
**Vibe**: Content-first, invisible chrome, text breathes

```css
:root {
  --chat-bg: #fafafa;
  --surface-1: #ffffff;
  --surface-2: #f3f4f6;
  --border: rgba(0,0,0,0.08);
  --text-primary: #111827;
  --text-secondary: #6b7280;
  --user-bubble-bg: #111827;
  --user-bubble-text: #ffffff;
  --assistant-bubble-bg: #f3f4f6;
  --assistant-bubble-text: #111827;
  --accent: #2563eb;
  --font-chat: 'Geist', 'Inter', sans-serif;
  --radius-bubble: 12px;
}
```

Design notes:
- No shadows, minimal borders
- Mono-weight typography (regular everywhere)
- Messages feel like footnotes, not cards
- 1px border max, prefer borderless

---

## Theme 2: Terminal / Hacker
**Best for**: Developer tools, CLI companions, code assistants  
**Vibe**: Green/amber on black, monospace, raw

```css
:root {
  --chat-bg: #0a0a0a;
  --surface-1: #0f0f0f;
  --surface-2: #141414;
  --border: rgba(0, 255, 65, 0.15);
  --text-primary: #00ff41;
  --text-secondary: rgba(0, 255, 65, 0.5);
  --user-bubble-bg: transparent;
  --user-bubble-text: #00ff41;
  --assistant-bubble-bg: transparent;
  --assistant-bubble-text: rgba(0, 255, 65, 0.85);
  --accent: #00ff41;
  --font-chat: 'JetBrains Mono', 'Fira Code', monospace;
  --radius-bubble: 2px;
}
```

Design notes:
- Use `>` or `$` prefix for user messages
- No rounded bubbles — rectangular or no container
- Blinking cursor on all active states
- Scanlines effect via CSS overlay (optional)
- Message borders are 1px dashed or dotted

```css
/* Scanlines overlay */
.chat-bg::after {
  content: '';
  position: fixed;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0,0,0,0.08) 2px,
    rgba(0,0,0,0.08) 4px
  );
  pointer-events: none;
  z-index: 9999;
}
```

---

## Theme 3: Soft / Conversational
**Best for**: Consumer apps, wellness bots, friendly assistants, children's products  
**Vibe**: Warm pastels, large radii, friendly type

```css
:root {
  --chat-bg: #fef6f0;
  --surface-1: #ffffff;
  --surface-2: #fde8d8;
  --border: rgba(251, 146, 60, 0.15);
  --text-primary: #1c1917;
  --text-secondary: #78716c;
  --user-bubble-bg: #fb923c;
  --user-bubble-text: #ffffff;
  --assistant-bubble-bg: #ffffff;
  --assistant-bubble-text: #1c1917;
  --accent: #f97316;
  --font-chat: 'Nunito', 'Quicksand', sans-serif;
  --radius-bubble: 24px;
  --radius-bubble-tail: 6px;
}
```

Design notes:
- Avatar is prominent (emoji, illustrated character, or photo)
- Message entrance animations (slide up + fade)
- Generous padding inside bubbles
- Reaction emojis on hover

---

## Theme 4: Professional / Enterprise
**Best for**: Customer support, enterprise SaaS, banking, healthcare  
**Vibe**: Neutral greys, structured, trustworthy, accessible

```css
:root {
  --chat-bg: #ffffff;
  --surface-1: #f8fafc;
  --surface-2: #f1f5f9;
  --border: #e2e8f0;
  --text-primary: #0f172a;
  --text-secondary: #64748b;
  --user-bubble-bg: #0f172a;
  --user-bubble-text: #ffffff;
  --assistant-bubble-bg: #f1f5f9;
  --assistant-bubble-text: #0f172a;
  --accent: #0ea5e9;
  --font-chat: 'Inter', system-ui, sans-serif;
  --radius-bubble: 8px;
}
```

Design notes:
- Always show company logo or product name in header
- Status indicators (online/offline) are important
- Accessible contrast always ≥ 4.5:1
- Agent info card (name, role, department) on conversation start
- CSAT / feedback ratings prominent

---

## Theme 5: Futuristic / AI-Native
**Best for**: AI-native products, creative tools, next-gen assistants  
**Vibe**: Dark glassmorphism, purple/blue gradients, glows, motion-rich

```css
:root {
  --chat-bg: #070711;
  --surface-1: rgba(255,255,255,0.04);
  --surface-2: rgba(255,255,255,0.07);
  --border: rgba(139, 92, 246, 0.2);
  --text-primary: #f0f0ff;
  --text-secondary: rgba(240,240,255,0.5);
  --user-bubble-bg: linear-gradient(135deg, #7c3aed, #2563eb);
  --user-bubble-text: #ffffff;
  --assistant-bubble-bg: rgba(255,255,255,0.06);
  --assistant-bubble-text: #f0f0ff;
  --accent: #8b5cf6;
  --glow: 0 0 20px rgba(139, 92, 246, 0.3);
  --font-chat: 'Space Grotesk', sans-serif;
  --radius-bubble: 16px;
}
```

Gradient background:
```css
.chat-container {
  background: 
    radial-gradient(ellipse at 20% 50%, rgba(120, 60, 200, 0.15) 0%, transparent 60%),
    radial-gradient(ellipse at 80% 20%, rgba(37, 99, 235, 0.12) 0%, transparent 60%),
    #070711;
}
```

Glass card effect:
```css
.bubble--assistant {
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255,255,255,0.08);
}
```

Design notes:
- Glow effect on streaming messages
- Particle or noise texture background (subtle)
- Aurora border animation on active input
- Pulse animation on typing indicator

```css
/* Aurora input border */
@keyframes aurora {
  0%, 100% { border-color: rgba(139, 92, 246, 0.4) }
  33% { border-color: rgba(37, 99, 235, 0.4) }
  66% { border-color: rgba(236, 72, 153, 0.4) }
}

.chat-input-bar:focus-within {
  animation: aurora 3s ease infinite;
}
```

---

## Motion & Animation Guidelines

### Message entrance animation
```css
.message-row {
  animation: message-in 200ms ease-out both;
}

@keyframes message-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

### Streaming text effect (token-by-token reveal)
Instead of raw character appending, add a subtle fade:
```css
.streaming-char {
  animation: char-reveal 80ms ease both;
}

@keyframes char-reveal {
  from { opacity: 0 }
  to { opacity: 1 }
}
```

### Hover states for messages
```css
.message-row:hover .message-actions {
  opacity: 1;
  transform: translateY(0);
}

.message-actions {
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 150ms ease, transform 150ms ease;
}
```

---

## Avatar Guidelines

| Context | Recommendation |
|---------|---------------|
| AI assistant | Abstract shape, gradient, or letter mark — NOT a humanoid robot |
| Customer support | Real agent photo or illustrated brand character |
| Developer tool | Terminal icon, ❯ symbol, or minimal geometric mark |
| Consumer/friendly | Illustrated character with expression states |
| Enterprise | Company logo mark |

```jsx
const Avatar = ({ role }) => {
  if (role === 'user') return null // Usually omit user avatar
  return (
    <div className="avatar avatar--assistant" aria-hidden="true">
      ✦
    </div>
  )
}
```

```css
.avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.avatar--assistant {
  background: linear-gradient(135deg, var(--accent), var(--user-bubble-bg));
  color: white;
}
```
