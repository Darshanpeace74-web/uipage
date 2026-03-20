# Chatbot UI Component Reference

## MessageBubble

The core display unit for each message in the conversation.

### Props / Data Shape
```ts
interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  status: 'sending' | 'sent' | 'streaming' | 'error' | 'complete'
  metadata?: {
    model?: string
    tokens?: number
    toolCalls?: ToolCall[]
  }
}
```

### React Implementation
```jsx
const MessageBubble = React.memo(({ message, showActions = true }) => {
  const isUser = message.role === 'user'
  const [copied, setCopied] = useState(false)

  const copyText = () => {
    navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`message-row ${isUser ? 'user' : 'assistant'}`}>
      {!isUser && <Avatar role="assistant" />}
      <div className="bubble-wrapper">
        <div className={`bubble bubble--${message.role} bubble--${message.status}`}>
          {message.status === 'streaming' 
            ? <StreamingContent content={message.content} />
            : <MarkdownContent content={message.content} />
          }
          {message.status === 'streaming' && <CursorBlink />}
        </div>
        
        <div className="message-meta">
          <RelativeTime date={message.timestamp} />
          {message.status === 'error' && (
            <button className="retry-btn" onClick={() => onRetry(message.id)}>
              Retry
            </button>
          )}
        </div>

        {showActions && message.status === 'complete' && (
          <MessageActions message={message} onCopy={copyText} copied={copied} />
        )}
      </div>
    </div>
  )
})
```

### CSS for MessageBubble
```css
.message-row {
  display: flex;
  gap: 10px;
  padding: 4px 16px;
  align-items: flex-end;
}

.message-row.user {
  flex-direction: row-reverse;
}

.bubble {
  max-width: min(520px, 75%);
  padding: 10px 14px;
  border-radius: var(--radius-bubble);
  line-height: 1.55;
  font-size: 14px;
}

.bubble--user {
  background: var(--user-bubble-bg);
  color: var(--user-bubble-text);
  border-bottom-right-radius: var(--radius-bubble-tail);
}

.bubble--assistant {
  background: var(--assistant-bubble-bg);
  color: var(--assistant-bubble-text);
  border-bottom-left-radius: var(--radius-bubble-tail);
}

.bubble--sending { opacity: 0.7; }
.bubble--error { 
  border: 1px solid #ef4444;
  background: rgba(239, 68, 68, 0.08);
}

/* Streaming cursor */
.cursor-blink {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: currentColor;
  margin-left: 1px;
  vertical-align: text-bottom;
  animation: blink 1s step-end infinite;
}
@keyframes blink { 50% { opacity: 0 } }
```

---

## ChatInput

Auto-resizing textarea with send controls.

```jsx
const ChatInput = ({ onSend, disabled, placeholder = "Message..." }) => {
  const [value, setValue] = useState('')
  const textareaRef = useRef(null)
  const MAX_ROWS = 8

  // Auto-resize
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const lineHeight = parseInt(getComputedStyle(el).lineHeight)
    const maxHeight = lineHeight * MAX_ROWS
    el.style.height = Math.min(el.scrollHeight, maxHeight) + 'px'
  }, [value])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
  }

  return (
    <div className="chat-input-wrapper">
      <div className="chat-input-bar">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className="chat-textarea"
          aria-label="Chat message input"
        />
        <button
          className={`send-btn ${value.trim() && !disabled ? 'active' : ''}`}
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          aria-label="Send message"
        >
          <SendIcon />
        </button>
      </div>
      <div className="input-hint">
        Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line
      </div>
    </div>
  )
}
```

```css
.chat-input-wrapper {
  padding: 12px 16px 16px;
  border-top: 1px solid var(--border);
}

.chat-input-bar {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-input);
  padding: 8px 8px 8px 16px;
  transition: border-color var(--transition-fast);
}

.chat-input-bar:focus-within {
  border-color: rgba(255,255,255,0.2);
}

.chat-textarea {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  resize: none;
  color: inherit;
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
  max-height: 180px;
  overflow-y: auto;
}

.send-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.1);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background var(--transition-fast), transform var(--transition-fast);
  flex-shrink: 0;
}

.send-btn.active {
  background: var(--user-bubble-bg);
  color: white;
}

.send-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.send-btn.active:hover { transform: scale(1.05); }

.input-hint {
  font-size: 11px;
  color: rgba(255,255,255,0.3);
  text-align: center;
  margin-top: 6px;
}
```

---

## MessageList (with auto-scroll)

```jsx
const MessageList = ({ messages, isStreaming }) => {
  const containerRef = useRef(null)
  const endRef = useRef(null)
  const [showScrollDown, setShowScrollDown] = useState(false)
  const isAtBottomRef = useRef(true)

  const checkScrollPosition = () => {
    const el = containerRef.current
    if (!el) return
    const threshold = 100
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    isAtBottomRef.current = distanceFromBottom < threshold
    setShowScrollDown(distanceFromBottom > threshold)
  }

  useEffect(() => {
    if (isAtBottomRef.current) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length, isStreaming])

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
    setShowScrollDown(false)
  }

  return (
    <div className="message-list-container" style={{ position: 'relative' }}>
      <div
        ref={containerRef}
        className="message-list"
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        onScroll={checkScrollPosition}
      >
        {messages.length === 0 && <WelcomeScreen />}
        
        {messages.map((msg, i) => {
          const prevMsg = messages[i - 1]
          const showDivider = prevMsg && 
            !isSameDay(new Date(msg.timestamp), new Date(prevMsg.timestamp))
          
          return (
            <React.Fragment key={msg.id}>
              {showDivider && <DateDivider date={msg.timestamp} />}
              <MessageBubble message={msg} />
            </React.Fragment>
          )
        })}
        
        {isStreaming && <TypingIndicator />}
        <div ref={endRef} />
      </div>

      {showScrollDown && (
        <button className="scroll-down-pill" onClick={scrollToBottom}>
          ↓ New messages
        </button>
      )}
    </div>
  )
}
```

---

## TypingIndicator

```jsx
const TypingIndicator = () => (
  <div className="message-row assistant">
    <Avatar role="assistant" />
    <div className="bubble bubble--assistant typing-indicator">
      <span className="dot" />
      <span className="dot" />
      <span className="dot" />
    </div>
  </div>
)
```

```css
.typing-indicator {
  display: flex;
  gap: 4px;
  padding: 14px 16px;
  width: fit-content;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.4;
  animation: typing-bounce 1.2s ease-in-out infinite;
}

.dot:nth-child(2) { animation-delay: 0.2s }
.dot:nth-child(3) { animation-delay: 0.4s }

@keyframes typing-bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4 }
  30% { transform: translateY(-4px); opacity: 1 }
}
```

---

## WelcomeScreen

```jsx
const WelcomeScreen = ({ onPromptClick, suggestions = [] }) => (
  <div className="welcome-screen">
    <div className="welcome-icon">✦</div>
    <h2 className="welcome-title">How can I help?</h2>
    <p className="welcome-subtitle">Ask me anything to get started</p>
    
    {suggestions.length > 0 && (
      <div className="suggestion-grid">
        {suggestions.map((s, i) => (
          <button key={i} className="suggestion-chip" onClick={() => onPromptClick(s.prompt)}>
            <span className="suggestion-icon">{s.icon}</span>
            <span className="suggestion-label">{s.label}</span>
          </button>
        ))}
      </div>
    )}
  </div>
)
```

---

## ToolCallCard (for AI agent UIs)

Visual representation of tool use / function calls.

```jsx
const ToolCallCard = ({ toolCall }) => {
  const [expanded, setExpanded] = useState(false)
  const statusIcons = { running: '⟳', success: '✓', error: '✗' }

  return (
    <div className={`tool-card tool-card--${toolCall.status}`}>
      <button className="tool-card-header" onClick={() => setExpanded(!expanded)}>
        <span className="tool-status-icon">{statusIcons[toolCall.status]}</span>
        <span className="tool-name">{toolCall.name}</span>
        <span className="tool-expand-icon">{expanded ? '▲' : '▼'}</span>
      </button>
      
      {expanded && (
        <div className="tool-card-body">
          <div className="tool-section">
            <label>Input</label>
            <pre>{JSON.stringify(toolCall.input, null, 2)}</pre>
          </div>
          {toolCall.output && (
            <div className="tool-section">
              <label>Output</label>
              <pre>{JSON.stringify(toolCall.output, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
```

```css
.tool-card {
  margin: 4px 0;
  border-radius: 8px;
  border: 1px solid var(--border);
  overflow: hidden;
  font-size: 12px;
}

.tool-card--running { border-color: rgba(234, 179, 8, 0.4); }
.tool-card--success { border-color: rgba(34, 197, 94, 0.3); }
.tool-card--error   { border-color: rgba(239, 68, 68, 0.4); }

.tool-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  background: var(--surface-1);
  border: none;
  cursor: pointer;
  text-align: left;
  font-size: 12px;
  color: inherit;
}

.tool-card-body {
  padding: 10px 12px;
  background: var(--surface-2);
}

.tool-card-body pre {
  margin: 4px 0 0;
  font-family: var(--font-mono);
  font-size: 11px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
```

---

## ConversationSidebar

```jsx
const ConversationSidebar = ({ conversations, activeId, onSelect, onNew }) => (
  <aside className="chat-sidebar">
    <div className="sidebar-header">
      <span className="sidebar-title">Chats</span>
      <button className="new-chat-btn" onClick={onNew} aria-label="New chat">+</button>
    </div>
    
    <div className="sidebar-search">
      <input type="search" placeholder="Search..." className="search-input" />
    </div>
    
    <nav className="conversation-list" aria-label="Conversations">
      {conversations.map(conv => (
        <button
          key={conv.id}
          className={`conversation-item ${conv.id === activeId ? 'active' : ''}`}
          onClick={() => onSelect(conv.id)}
        >
          <span className="conv-title">{conv.title}</span>
          <span className="conv-date">{formatRelative(conv.updatedAt)}</span>
        </button>
      ))}
    </nav>
  </aside>
)
```
