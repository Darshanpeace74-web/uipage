# AI Agent UI Patterns

## Overview

Agent UIs differ from simple chatbots — they expose tool use, multi-step reasoning, progress, and intermediate results. This reference covers patterns specific to AI agent interfaces.

---

## Thinking / Reasoning Indicator

When the agent is processing (not yet generating output):

```jsx
const ThinkingIndicator = ({ phase = 'thinking' }) => {
  const labels = {
    thinking: 'Thinking...',
    searching: 'Searching the web...',
    reading: 'Reading document...',
    coding: 'Writing code...',
    analyzing: 'Analyzing...',
  }

  return (
    <div className="thinking-indicator">
      <div className="thinking-orb" />
      <span className="thinking-label">{labels[phase]}</span>
    </div>
  )
}
```

```css
.thinking-indicator {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  color: var(--text-secondary);
  font-size: 13px;
  font-style: italic;
}

.thinking-orb {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
  animation: orb-pulse 1.5s ease-in-out infinite;
}

@keyframes orb-pulse {
  0%, 100% { opacity: 0.4; transform: scale(1) }
  50% { opacity: 1; transform: scale(1.4) }
}
```

---

## Multi-Step Progress Tracker

For agents with known steps (e.g., research → write → review):

```jsx
const AgentProgress = ({ steps, currentStep }) => (
  <div className="agent-progress">
    {steps.map((step, i) => {
      const state = i < currentStep ? 'done' : i === currentStep ? 'active' : 'pending'
      return (
        <div key={i} className={`progress-step progress-step--${state}`}>
          <div className="step-indicator">
            {state === 'done' ? '✓' : state === 'active' ? <Spinner /> : i + 1}
          </div>
          <span className="step-label">{step}</span>
          {i < steps.length - 1 && <div className="step-connector" />}
        </div>
      )
    })}
  </div>
)
```

---

## Tool Call Timeline

A collapsible timeline of everything the agent did:

```jsx
const AgentTimeline = ({ events }) => (
  <div className="agent-timeline">
    {events.map((event, i) => (
      <div key={i} className={`timeline-event timeline-event--${event.type}`}>
        <div className="timeline-icon">{getEventIcon(event.type)}</div>
        <div className="timeline-content">
          <div className="timeline-label">{event.label}</div>
          {event.detail && (
            <details className="timeline-detail">
              <summary>Details</summary>
              <pre>{JSON.stringify(event.detail, null, 2)}</pre>
            </details>
          )}
        </div>
        <div className="timeline-time">{formatTime(event.timestamp)}</div>
      </div>
    ))}
  </div>
)

const getEventIcon = (type) => ({
  tool_call: '🔧',
  web_search: '🔍',
  file_read: '📄',
  code_exec: '💻',
  api_call: '🌐',
  error: '⚠️',
  complete: '✓',
})[type] || '•'
```

```css
.agent-timeline {
  border-left: 2px solid var(--border);
  padding-left: 16px;
  margin: 8px 0 8px 16px;
}

.timeline-event {
  position: relative;
  padding: 6px 0;
  display: grid;
  grid-template-columns: 20px 1fr auto;
  gap: 8px;
  align-items: flex-start;
  font-size: 12px;
}

.timeline-event::before {
  content: '';
  position: absolute;
  left: -20px;
  top: 10px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--border);
  border: 2px solid var(--chat-bg);
}

.timeline-event--complete::before { background: #22c55e; }
.timeline-event--error::before { background: #ef4444; }
```

---

## Structured Output Cards

When an agent returns structured data (table, list, chart), render it as a card rather than raw JSON:

```jsx
const StructuredResult = ({ data, type }) => {
  const renderers = {
    table: TableCard,
    list: ListCard,
    code: CodeCard,
    comparison: ComparisonCard,
  }
  
  const Renderer = renderers[type] || TextCard
  return (
    <div className="result-card">
      <div className="result-card-header">
        <span className="result-type">{type}</span>
      </div>
      <Renderer data={data} />
    </div>
  )
}
```

---

## Interruption / Human-in-the-Loop UI

For agents that need approval before taking actions:

```jsx
const ApprovalRequest = ({ action, onApprove, onDeny, onModify }) => (
  <div className="approval-request">
    <div className="approval-icon">⚡</div>
    <div className="approval-body">
      <div className="approval-title">Action requires approval</div>
      <div className="approval-description">{action.description}</div>
      
      {action.details && (
        <details className="approval-details">
          <summary>View details</summary>
          <pre>{JSON.stringify(action.details, null, 2)}</pre>
        </details>
      )}
    </div>
    
    <div className="approval-actions">
      <button className="btn btn--danger" onClick={onDeny}>Deny</button>
      <button className="btn btn--secondary" onClick={onModify}>Modify</button>
      <button className="btn btn--primary" onClick={onApprove}>Approve</button>
    </div>
  </div>
)
```

```css
.approval-request {
  border: 1px solid rgba(234, 179, 8, 0.4);
  border-radius: 10px;
  padding: 14px 16px;
  background: rgba(234, 179, 8, 0.05);
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 8px 0;
}

.approval-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.btn--primary { background: var(--accent); color: white; }
.btn--danger { background: rgba(239,68,68,0.15); color: #ef4444; }
.btn--secondary { background: var(--surface-2); color: var(--text-primary); }
```

---

## Agent Error Recovery UI

```jsx
const AgentError = ({ error, onRetry, onSkip }) => (
  <div className="agent-error">
    <div className="error-header">
      <span>⚠️ Agent encountered an error</span>
    </div>
    <div className="error-message">{error.message}</div>
    {error.recoverable && (
      <div className="error-actions">
        <button onClick={onRetry}>↩ Retry this step</button>
        <button onClick={onSkip}>Skip and continue</button>
      </div>
    )}
  </div>
)
```

---

## Context Window / Token Usage Indicator

```jsx
const TokenUsage = ({ used, max }) => {
  const pct = (used / max) * 100
  const color = pct > 90 ? '#ef4444' : pct > 70 ? '#f59e0b' : '#22c55e'
  
  return (
    <div className="token-usage" title={`${used.toLocaleString()} / ${max.toLocaleString()} tokens`}>
      <div className="token-bar">
        <div className="token-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="token-label">{Math.round(pct)}% context used</span>
    </div>
  )
}
```

---

## Streaming Tool Call (live updates)

When a tool is running and returning partial results:

```jsx
const LiveToolCall = ({ name, status, partialOutput }) => (
  <div className={`tool-card tool-card--${status}`}>
    <div className="tool-card-header">
      <span className={`tool-spinner ${status === 'running' ? 'spinning' : ''}`}>⟳</span>
      <span>{name}</span>
      <span className="tool-status">{status}</span>
    </div>
    {partialOutput && (
      <div className="tool-output tool-output--streaming">
        <pre>{partialOutput}</pre>
        {status === 'running' && <span className="cursor-blink" />}
      </div>
    )}
  </div>
)
```
