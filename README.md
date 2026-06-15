# claude-chat-ui

A small **React + TypeScript streaming chat component** for Claude. The design
puts all the logic in a framework-free reducer (`chatReducer`) so it's unit
tested without a DOM, leaving the React layer as a thin, declarative view.

```
chatReducer (pure, tested) ──► useClaudeChat (hook) ──► <ChatWindow/> (view)
```

## Architecture

| File | Responsibility | Tested by |
| --- | --- | --- |
| `chatState.ts` | message + streaming state machine | `node --test` ✅ |
| `useClaudeChat.ts` | React hook: wires reducer to a streamer | typecheck |
| `ChatWindow.tsx` | presentational chat view | typecheck |

The streaming transport is **injected** (`ChatStreamer`), so the component isn't
tied to any particular API client.

## Usage

```tsx
import { ChatWindow, type ChatStreamer } from "claude-chat-ui";

// Stream from YOUR backend proxy — never put an Anthropic API key in the browser.
const streamer: ChatStreamer = async function* (messages) {
  const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages }) });
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    yield value;           // forward server-sent text deltas
  }
};

export default () => <ChatWindow streamer={streamer} />;
```

## Run the demo

```bash
npm install
npm run dev      # offline demo with a fake word-by-word streamer
npm test         # runs the reducer test suite (node --test)
```

> The reducer tests run with zero install (Node 22.6+). The React app needs
> `npm install` for `react`, `react-dom` and `vite`.

## Why a reducer?

Streaming UIs are stateful and easy to get subtly wrong (appending to the wrong
message, races between deltas and completion). Modeling it as a pure reducer
makes those transitions explicit and testable — the suite covers full streaming
exchanges, out-of-order deltas, error states and immutability.

## License

MIT — see [LICENSE](LICENSE).
