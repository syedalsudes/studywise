export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  attachments?: StudyDocument[];
};

export type ChatSession = {
  id: string;
  title: string;
  messages: ChatMessage[];
};

export type StudyDocument = {
  id: string;
  filename: string;
  pageCount: number;
};

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');
export const INITIAL_GREETING: ChatMessage = {
  role: 'assistant',
  content: 'Hi! I can help with questions about almost anything. Upload your study materials whenever you like, and I can use them as extra context.',
};
