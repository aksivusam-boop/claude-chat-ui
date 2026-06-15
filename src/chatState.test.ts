import { test } from "node:test";
import assert from "node:assert/strict";
import {
  chatReducer,
  initialChatState,
  type ChatState,
} from "./chatState.ts";

function run(actions: Parameters<typeof chatReducer>[1][]): ChatState {
  return actions.reduce(chatReducer, initialChatState);
}

test("a full streaming exchange accumulates assistant text", () => {
  const state = run([
    { type: "user_message", id: "u1", content: "hi" },
    { type: "assistant_start", id: "a1" },
    { type: "assistant_delta", text: "Hel" },
    { type: "assistant_delta", text: "lo!" },
    { type: "assistant_done" },
  ]);
  assert.equal(state.status, "idle");
  assert.deepEqual(
    state.messages.map((m) => `${m.role}:${m.content}`),
    ["user:hi", "assistant:Hello!"],
  );
});

test("deltas are ignored when not streaming", () => {
  const state = run([
    { type: "user_message", id: "u1", content: "hi" },
    { type: "assistant_delta", text: "ghost" }, // no assistant_start yet
  ]);
  assert.equal(state.messages.length, 1);
  assert.equal(state.messages[0]!.content, "hi");
});

test("error sets status and message", () => {
  const state = run([
    { type: "user_message", id: "u1", content: "hi" },
    { type: "assistant_start", id: "a1" },
    { type: "error", message: "network down" },
  ]);
  assert.equal(state.status, "error");
  assert.equal(state.error, "network down");
});

test("a new user message clears a prior error", () => {
  const state = run([
    { type: "error", message: "boom" },
    { type: "user_message", id: "u1", content: "retry" },
  ]);
  assert.equal(state.status, "idle");
  assert.equal(state.error, null);
});

test("reset returns to the initial state", () => {
  const state = run([
    { type: "user_message", id: "u1", content: "hi" },
    { type: "reset" },
  ]);
  assert.deepEqual(state, initialChatState);
});

test("reducer is pure — it does not mutate the previous state", () => {
  const before = initialChatState;
  const after = chatReducer(before, { type: "user_message", id: "u1", content: "hi" });
  assert.notEqual(before, after);
  assert.equal(before.messages.length, 0); // unchanged
});
