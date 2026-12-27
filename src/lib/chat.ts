export type ChatMessage = {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  sourceDocuments?: StudyDocument[];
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
  pageCount?: number;
  chatId?: string;
  messageId?: string;
};

export function messageAnchor(chatId: string, messageId: string) {
  return `message-${chatId}-${messageId}`;
}

export function documentUrl(documentId: string, workspaceId: string) {
  return `${API_URL}/api/documents/${encodeURIComponent(documentId)}/file?session_id=${encodeURIComponent(workspaceId)}`;
}

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000').replace(/\/$/, '');
export const INITIAL_GREETING: ChatMessage = {
  role: 'assistant',
  content: 'Hi! I can help with questions about almost anything. Upload your study materials whenever you like, and I can use them as extra context.',
};
