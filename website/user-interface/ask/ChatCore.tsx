'use client';

import { useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';

export type ChatApi = {
  messages: UIMessage[];
  status: 'submitted' | 'streaming' | 'ready' | 'error';
  error?: Error;
  send: (m: { text: string }, o: { body: object }) => void;
  setMessages: (m: UIMessage[]) => void;
  clearError: () => void;
};

const transport = new DefaultChatTransport({ api: '/api/chat' });

/** The one chat instance of the site, loaded when the first question is asked (AgentProvider). It renders nothing: it publishes its state. */
export default function ChatCore({ onChat }: { onChat: (c: ChatApi) => void }) {
  // Throttle stream-driven re-renders to ~20fps: unthrottled, every SSE chunk (tens per second on
  // Gemini Flash) re-renders all chat surfaces and re-parses the growing answer's markdown.
  const { messages, sendMessage, status, setMessages, error, clearError } = useChat({ transport, experimental_throttle: 50 });
  useEffect(() => {
    onChat({ messages, status, error, send: (m, o) => { void sendMessage(m, o); }, setMessages, clearError });
  }, [onChat, messages, status, error, sendMessage, setMessages, clearError]);
  return null;
}
