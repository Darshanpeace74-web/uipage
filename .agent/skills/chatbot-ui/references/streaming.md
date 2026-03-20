# Streaming Text Reference

## Overview

Streaming is critical for modern AI chat UIs. Users expect to see responses appear token-by-token — waiting for a full response before display feels broken.

---

## Pattern 1: Anthropic API Streaming (fetch + ReadableStream)

```javascript
async function streamMessage(userMessage, onChunk, onComplete, onError) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      stream: true,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })

  if (!response.ok) {
    onError(new Error(`API error: ${response.status}`))
    return
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() // keep incomplete last line

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6)
        if (data === '[DONE]') { onComplete(); return }

        try {
          const event = JSON.parse(data)
          if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
            onChunk(event.delta.text)
          }
        } catch (e) {
          // skip malformed events
        }
      }
    }
  } catch (err) {
    onError(err)
  } finally {
    reader.releaseLock()
  }
}
```

---

## Pattern 2: React State for Streaming Messages

```jsx
const useChat = () => {
  const [messages, setMessages] = useState([])
  const [isStreaming, setIsStreaming] = useState(false)

  const sendMessage = async (userText) => {
    // Add user message
    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userText,
      timestamp: new Date(),
      status: 'sent',
    }

    // Add empty assistant message placeholder
    const assistantMsgId = crypto.randomUUID()
    const assistantMsg = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      status: 'streaming',
    }

    setMessages(prev => [...prev, userMsg, assistantMsg])
    setIsStreaming(true)

    // Buffer updates to avoid excessive re-renders
    let contentBuffer = ''
    let lastUpdate = Date.now()
    const FLUSH_INTERVAL_MS = 50

    const flushBuffer = (final = false) => {
      if (contentBuffer || final) {
        const snapshot = contentBuffer
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId
              ? { ...m, content: snapshot, status: final ? 'complete' : 'streaming' }
              : m
          )
        )
      }
    }

    await streamMessage(
      userText,
      (chunk) => {
        contentBuffer += chunk
        const now = Date.now()
        if (now - lastUpdate > FLUSH_INTERVAL_MS) {
          flushBuffer()
          lastUpdate = now
        }
      },
      () => {
        flushBuffer(true)
        setIsStreaming(false)
      },
      (err) => {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId
              ? { ...m, content: 'Something went wrong. Please try again.', status: 'error' }
              : m
          )
        )
        setIsStreaming(false)
      }
    )
  }

  return { messages, isStreaming, sendMessage }
}
```

---

## Pattern 3: Markdown Rendering During Stream

Don't try to render markdown mid-stream character by character — it creates broken HTML. Instead:

```jsx
const StreamingContent = ({ content }) => {
  // For streaming: render as plain text with line breaks preserved
  // Switch to full markdown once complete
  return (
    <div className="message-content streaming">
      {content.split('\n').map((line, i) => (
        <span key={i}>
          {line}
          {i < content.split('\n').length - 1 && <br />}
        </span>
      ))}
    </div>
  )
}

const MarkdownContent = ({ content }) => {
  // Use react-markdown or similar for completed messages
  // For artifacts, you can use a lightweight renderer
  return <div className="message-content markdown" dangerouslySetInnerHTML={{ 
    __html: simpleMarkdown(content) 
  }} />
}

// Minimal markdown renderer (no dependencies)
function simpleMarkdown(text) {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(.+)$/gm, (m) => m.startsWith('<') ? m : `<p>${m}</p>`)
}
```

---

## Performance: Batching Updates

Avoid re-rendering on every single character. Batch updates:

```javascript
// Bad: re-render on every char
onChunk: (c) => setContent(prev => prev + c)

// Good: batch every 50ms
let buffer = ''
const flush = debounce(() => {
  setContent(c => c + buffer)
  buffer = ''
}, 50)

onChunk: (c) => {
  buffer += c
  flush()
}
```

---

## Abort / Cancel Streaming

```jsx
const abortRef = useRef(null)

const sendMessage = async (text) => {
  abortRef.current = new AbortController()
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: abortRef.current.signal
    })
    // ...stream...
  } catch (err) {
    if (err.name === 'AbortError') {
      // User cancelled — mark message as complete with what we have
      setMessages(prev => prev.map(m => 
        m.status === 'streaming' ? { ...m, status: 'complete' } : m
      ))
    }
  }
}

const cancelStream = () => {
  abortRef.current?.abort()
}
```

Show a stop button while streaming:
```jsx
{isStreaming && (
  <button className="stop-btn" onClick={cancelStream}>
    ⬛ Stop
  </button>
)}
```
