import type { Product } from '../../products';

export type ChatRole = 'user' | 'bot';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  timestamp: number;
  /** Shown as cards under a bot reply. Missing or empty means no cards. */
  products?: Product[];
}
