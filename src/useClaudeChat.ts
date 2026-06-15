/**
 * A React hook wrapping the chat reducer and a streaming transport.
 *
 * The transport (`ChatStreamer`) is injected, so this hook is decoupled from how
 * you reach the model. In the browser you should stream from *your own backend*
 * proxy rather than calling the Anthropic API directly (never ship an API key to
 * the client).
 */
import { useCallback, useReducer, useRef } from "react";
import {
  chatReducer,
  initialChatState,
  type ChatState,
  type ChatStreamer,
} from "./chatState.ts";

let counter = 0;
const nextId = (): string => `m${Date.now()}-${counter++}`;

export interface UseClaudeChat {
  state: ChatState;
  send: (text: string) => Promise<void>;
  reset: () => void;
}

export function useClaudeChat(streamer: ChatStreamer): UseClaudeChat {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const send = useCallback(
    async (text: string): Promise<void> => {
      if (!text.trim()) return;
      dispatch({ type: "user_message", id: nextId(), content: text });
      dispatch({ type: "assistant_start", id: nextId() });
      try {
        const conversation = [
          ...stateRef.current.messages,
          { id: nextId(), role: "user" as const, content: text },
        ];
        for await (const delta of streamer(conversation)) {
          dispatch({ type: "assistant_delta", text: delta });
        }
        dispatch({ type: "assistant_done" });
      } catch (err) {
        dispatch({ type: "error", message: err instanceof Error ? err.message : String(err) });
      }
    },
    [streamer],
  );

  const reset = useCallback(() => dispatch({ type: "reset" }), []);

  return { state, send, reset };
}
