import axios from 'axios';
import type { Product } from '../../products';

// Deliberately not axiosInstance: that instance injects the storefront JWT
// and hard-redirects to /login on 401, neither of which applies to this
// unauthenticated ai-server endpoint.
// Matches nginx's proxy_read_timeout for /ai (see frontend/nginx.conf) so the
// browser doesn't give up before a slow CPU-inference response finishes.
const aiClient = axios.create({
  baseURL: (import.meta.env.VITE_AI_URL ?? '').replace(/\/+$/, '') || '/ai',
  timeout: 180000
});

interface ChatHistoryTurn {
  role: 'user' | 'bot';
  text: string;
}

interface ChatRequest {
  message: string;
  history: ChatHistoryTurn[];
  conversationId: string;
}

interface ChatResponse {
  reply: string;
  // Older ai-server versions don't send this.
  products?: Product[];
}

export const chatApi = {
  sendMessage: (message: string, history: ChatHistoryTurn[], conversationId: string) =>
    aiClient.post<ChatResponse>('/chat', { message, history, conversationId } satisfies ChatRequest)
};
