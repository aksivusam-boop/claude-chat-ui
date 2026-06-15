/**
 * Standalone demo entry. Uses a fake offline streamer so `npm run dev` shows a
 * working, streaming chat with no API key. Replace `fakeStreamer` with a call to
 * your backend that proxies the Anthropic Messages API.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ChatWindow } from "./ChatWindow.tsx";
import type { ChatMessage } from "./chatState.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function* fakeStreamer(messages: ChatMessage[]): AsyncGenerator<string> {
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const reply = `You said: "${lastUser?.content ?? ""}". This text is streamed word by word.`;
  for (const word of reply.split(" ")) {
    await sleep(60);
    yield word + " ";
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ChatWindow streamer={fakeStreamer} />
  </StrictMode>,
);
