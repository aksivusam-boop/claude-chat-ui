/**
 * A minimal, dependency-free chat view bound to `useClaudeChat`.
 *
 * Styling is intentionally inline and tiny so the component drops into any app;
 * replace it with your design system. All logic lives in the hook/reducer.
 */
import { useState, type FormEvent } from "react";
import { useClaudeChat } from "./useClaudeChat.ts";
import type { ChatStreamer } from "./chatState.ts";

export interface ChatWindowProps {
  /** Streams assistant text deltas for the conversation (e.g. via your backend). */
  streamer: ChatStreamer;
  placeholder?: string;
}

export function ChatWindow({ streamer, placeholder = "Message Claude…" }: ChatWindowProps) {
  const { state, send } = useClaudeChat(streamer);
  const [draft, setDraft] = useState("");
  const busy = state.status === "streaming";

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const text = draft;
    setDraft("");
    void send(text);
  }

  return (
    <div className="claude-chat" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
        {state.messages.map((m) => (
          <li key={m.id} data-role={m.role} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start" }}>
            <span style={{ fontSize: 12, opacity: 0.6 }}>{m.role}</span>
            <p style={{ margin: "2px 0", whiteSpace: "pre-wrap" }}>{m.content || (busy ? "…" : "")}</p>
          </li>
        ))}
      </ol>

      {state.status === "error" && (
        <p role="alert" style={{ color: "crimson" }}>{state.error}</p>
      )}

      <form onSubmit={onSubmit} style={{ display: "flex", gap: 8 }}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          aria-label="Message"
          style={{ flex: 1 }}
        />
        <button type="submit" disabled={busy || !draft.trim()}>
          {busy ? "…" : "Send"}
        </button>
      </form>
    </div>
  );
}
