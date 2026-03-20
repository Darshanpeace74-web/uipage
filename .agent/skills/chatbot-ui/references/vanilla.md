# Vanilla JS Chat Widget

Use this for: embeds, no-framework environments, lightweight widgets, iframes

## Complete Single-File Widget (~250 lines)

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Chat Widget</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0f0f10;
    --surface: #1a1a1e;
    --border: rgba(255,255,255,0.08);
    --text: #e8e8ed;
    --text-muted: rgba(232,232,237,0.5);
    --user-bg: #2563eb;
    --radius: 18px;
  }

  body { background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; height: 100vh; display: flex; flex-direction: column; }

  #chat-container { display: flex; flex-direction: column; height: 100%; max-width: 720px; margin: 0 auto; width: 100%; }

  #chat-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .agent-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #7c3aed, #2563eb); display: flex; align-items: center; justify-content: center; font-size: 14px; }
  .agent-info .name { font-weight: 600; font-size: 14px; }
  .agent-info .status { font-size: 12px; color: var(--text-muted); }
  .status-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #22c55e; margin-right: 4px; }

  #messages {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    scroll-behavior: smooth;
  }

  .msg { display: flex; align-items: flex-end; gap: 8px; animation: msg-in 200ms ease-out; }
  .msg.user { flex-direction: row-reverse; }
  @keyframes msg-in { from { opacity: 0; transform: translateY(8px) } }

  .bubble {
    max-width: 75%;
    padding: 10px 14px;
    border-radius: var(--radius);
    font-size: 14px;
    line-height: 1.55;
  }
  .msg.user .bubble { background: var(--user-bg); border-bottom-right-radius: 4px; }
  .msg.assistant .bubble { background: var(--surface); border-bottom-left-radius: 4px; }

  .typing-bubble { display: flex; gap: 4px; padding: 14px 16px !important; width: fit-content; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--text-muted); animation: bounce 1.2s ease-in-out infinite; }
  .dot:nth-child(2) { animation-delay: .2s }
  .dot:nth-child(3) { animation-delay: .4s }
  @keyframes bounce { 0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-4px);opacity:1} }

  #input-area { padding: 12px 16px 20px; border-top: 1px solid var(--border); }
  #input-bar {
    display: flex;
    align-items: flex-end;
    gap: 8px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 26px;
    padding: 8px 8px 8px 16px;
    transition: border-color .15s;
  }
  #input-bar:focus-within { border-color: rgba(255,255,255,.2); }
  #input {
    flex: 1;
    background: none;
    border: none;
    outline: none;
    resize: none;
    color: var(--text);
    font: inherit;
    font-size: 14px;
    line-height: 1.5;
    max-height: 120px;
    overflow-y: auto;
  }
  #input::placeholder { color: var(--text-muted); }
  #send {
    width: 32px; height: 32px; border-radius: 50%;
    border: none; background: rgba(255,255,255,.1);
    color: var(--text); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: background .15s, transform .15s;
    flex-shrink: 0;
  }
  #send:not(:disabled):hover { background: var(--user-bg); transform: scale(1.05); }
  #send:disabled { opacity: .4; cursor: not-allowed; }

  .hint { font-size: 11px; color: var(--text-muted); text-align: center; margin-top: 6px; }
</style>
</head>
<body>
<div id="chat-container">
  <div id="chat-header">
    <div class="agent-avatar">✦</div>
    <div class="agent-info">
      <div class="name">Assistant</div>
      <div class="status"><span class="status-dot"></span>Online</div>
    </div>
  </div>

  <div id="messages" role="log" aria-live="polite" aria-label="Conversation"></div>

  <div id="input-area">
    <div id="input-bar">
      <textarea id="input" rows="1" placeholder="Message... (Enter to send)"></textarea>
      <button id="send" disabled aria-label="Send message">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
      </button>
    </div>
    <div class="hint">Enter to send · Shift+Enter for new line</div>
  </div>
</div>

<script>
const messagesEl = document.getElementById('messages')
const inputEl = document.getElementById('input')
const sendBtn = document.getElementById('send')

let isStreaming = false
let conversationHistory = []

// Auto-resize textarea
inputEl.addEventListener('input', () => {
  inputEl.style.height = 'auto'
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px'
  sendBtn.disabled = !inputEl.value.trim() || isStreaming
})

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
})

sendBtn.addEventListener('click', sendMessage)

function addMessage(role, content) {
  const row = document.createElement('div')
  row.className = `msg ${role}`
  const bubble = document.createElement('div')
  bubble.className = 'bubble'
  bubble.textContent = content
  row.appendChild(bubble)
  messagesEl.appendChild(row)
  scrollToBottom()
  return bubble
}

function showTyping() {
  const row = document.createElement('div')
  row.className = 'msg assistant'
  row.id = 'typing-row'
  const bubble = document.createElement('div')
  bubble.className = 'bubble typing-bubble'
  bubble.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>'
  row.appendChild(bubble)
  messagesEl.appendChild(row)
  scrollToBottom()
}

function hideTyping() {
  document.getElementById('typing-row')?.remove()
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight
}

async function sendMessage() {
  const text = inputEl.value.trim()
  if (!text || isStreaming) return

  inputEl.value = ''
  inputEl.style.height = 'auto'
  sendBtn.disabled = true
  isStreaming = true

  addMessage('user', text)
  conversationHistory.push({ role: 'user', content: text })

  showTyping()

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        stream: true,
        messages: conversationHistory,
      })
    })

    hideTyping()
    const bubble = addMessage('assistant', '')
    let fullContent = ''

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buf = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n'); buf = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const ev = JSON.parse(line.slice(6))
          if (ev.type === 'content_block_delta' && ev.delta?.text) {
            fullContent += ev.delta.text
            bubble.textContent = fullContent
            scrollToBottom()
          }
        } catch {}
      }
    }

    conversationHistory.push({ role: 'assistant', content: fullContent })

  } catch (err) {
    hideTyping()
    addMessage('assistant', '⚠️ Error: ' + err.message)
  } finally {
    isStreaming = false
    sendBtn.disabled = !inputEl.value.trim()
    inputEl.focus()
  }
}

inputEl.focus()
</script>
</body>
</html>
```

## Floating Widget (Embedded)

For a floating chat button + overlay pattern:

```javascript
// Inject into any page
(function() {
  const btn = document.createElement('button')
  btn.id = 'chat-launcher'
  btn.innerHTML = '💬'
  btn.style.cssText = `
    position: fixed; bottom: 24px; right: 24px;
    width: 56px; height: 56px; border-radius: 50%;
    background: #2563eb; color: white; border: none;
    font-size: 22px; cursor: pointer; z-index: 9999;
    box-shadow: 0 4px 24px rgba(37,99,235,0.4);
    transition: transform 0.2s;
  `
  btn.onmouseenter = () => btn.style.transform = 'scale(1.1)'
  btn.onmouseleave = () => btn.style.transform = 'scale(1)'
  
  const overlay = document.createElement('div')
  overlay.id = 'chat-overlay'
  overlay.style.cssText = `
    position: fixed; bottom: 96px; right: 24px;
    width: 380px; height: 540px;
    border-radius: 16px; overflow: hidden;
    box-shadow: 0 16px 64px rgba(0,0,0,0.4);
    z-index: 9998; display: none;
  `
  overlay.innerHTML = '<iframe src="/chat-widget.html" style="width:100%;height:100%;border:none;"></iframe>'
  
  let open = false
  btn.onclick = () => {
    open = !open
    overlay.style.display = open ? 'block' : 'none'
    btn.innerHTML = open ? '✕' : '💬'
  }
  
  document.body.appendChild(overlay)
  document.body.appendChild(btn)
})()
```
