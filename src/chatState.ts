/**
 * Pure chat state + reducer — the logic core of the chat UI.
 *
 * Keeping streaming/message state in a framework-free reducer means it can be
 * unit-tested without React or a DOM, and the React layer becomes a thin,
 * declarative view over it.
 */

export type Role = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
}

export type Status = "idle" | "streaming" | "error";

export interface ChatState {
  messages: ChatMessage[];
  status: Status;
  error: string | null;
}

export const initialChatState: ChatState = {
  messages: [],
  status: "idle",
  error: null,
};

export type ChatAction =
  | { type: "user_message"; id: string; content: string }
  | { type: "assistant_start"; id: string }
  | { type: "assistant_delta"; text: string }
  | { type: "assistant_done" }
  | { type: "error"; message: string }
  | { type: "reset" };

function lastMessage(state: ChatState): ChatMessage | undefined {
  return state.messages[state.messages.length - 1];
}

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "user_message":
      return {
        ...state,
        status: "idle",
        error: null,
        messages: [
          ...state.messages,
          { id: action.id, role: "user", content: action.content },
        ],
      };

    case "assistant_start":
      return {
        ...state,
        status: "streaming",
        error: null,
        messages: [
          ...state.messages,
          { id: action.id, role: "assistant", content: "" },
        ],
      };

    case "assistant_delta": {
      const last = lastMessage(state);
      // Defensive: only append while actively streaming into an assistant turn.
      if (state.status !== "streaming" || !last || last.role !== "assistant") {
        return state;
      }
      const updated = { ...last, content: last.content + action.text };
      return {
        ...state,
        messages: [...state.messages.slice(0, -1), updated],
      };
    }

    case "assistant_done":
      return { ...state, status: "idle" };

    case "error":
      return { ...state, status: "error", error: action.message };

    case "reset":
      return initialChatState;

    default:
      return state;
  }
}

/** A stream of text deltas for the given conversation (inject your transport). */
export type ChatStreamer = (messages: ChatMessage[]) => AsyncIterable<string>;
