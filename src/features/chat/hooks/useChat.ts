import { useState } from 'react';
import axios from 'axios';
import type { ChatMessage } from '../types/chat.types';
import { chatApi } from '../api/chatApi';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'bot',
  text: 'Hi! Ask me about our products, prices or categories.',
  timestamp: Date.now(),
};

const ERROR_REPLY_TEXT = "Sorry, I couldn't reach the assistant. Please try again.";

const createId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const createMessage = (role: ChatMessage['role'], text: string): ChatMessage => ({
  id: createId(),
  role,
  text,
  timestamp: Date.now(),
});

export const useChat = () => {
  const [conversationId] = useState(createId);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [isBotTyping, setIsBotTyping] = useState(false);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const history = messages.map(({ role, text: turnText }) => ({ role, text: turnText }));

    setMessages((prev) => [...prev, createMessage('user', text)]);
    setIsBotTyping(true);

    try {
      const { data } = await chatApi.sendMessage(text, history, conversationId);
      setMessages((prev) => [...prev, { ...createMessage('bot', data.reply), products: data.products }]);
    } catch (err) {
      const rateLimitText =
        axios.isAxiosError(err) && err.response?.status === 429 && typeof err.response.data?.error === 'string'
          ? err.response.data.error
          : null;
      setMessages((prev) => [...prev, createMessage('bot', rateLimitText ?? ERROR_REPLY_TEXT)]);
    } finally {
      setIsBotTyping(false);
    }
  };

  return { messages, isBotTyping, sendMessage };
};
