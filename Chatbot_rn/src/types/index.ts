export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  error?: boolean;
}

export interface ChatContext {
  product: string | null;
  issue: string | null;
  urgency: 'low' | 'medium' | 'high' | null;
  ticketId: string | null;
  state: 'greeting' | 'collecting_product' | 'collecting_issue' | 'collecting_urgency' | 'confirming' | 'complete';
}

export interface ChatState {
  sessionId: string | null;
  messages: Message[];
  context: ChatContext;
  pending: boolean;
  lastLatencyMs: number;
  error: string | null;
}

export interface SendMessageResponse {
  reply: string;
  context: ChatContext;
  latencyMs: number;
}

export interface ErrorResponse {
  error: string;
  retryAfterMs?: number;
  latencyMs?: number;
}
