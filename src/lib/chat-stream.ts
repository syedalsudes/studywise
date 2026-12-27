import { API_URL, type StudyDocument } from '@/lib/chat';

type ChatResult = {
  answer: string;
  sources: string[];
  source_documents?: StudyDocument[];
};

type ChatEvent =
  | { type: 'status'; message: string }
  | ({ type: 'result' } & ChatResult)
  | { type: 'error'; message: string }
  | { type: 'done' };

export async function streamChat(
  body: object,
  onStatus: (message: string) => void,
): Promise<ChatResult> {
  const response = await fetch(`${API_URL}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok || !response.body) {
    throw new Error('Could not connect to the Studywise API.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let result: ChatResult | undefined;
  const handleLine = (line: string) => {
    if (!line.trim()) return;
    const event = JSON.parse(line) as ChatEvent;
    if (event.type === 'status') onStatus(event.message);
    if (event.type === 'error') throw new Error(event.message);
    if (event.type === 'result') result = event;
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      lines.forEach(handleLine);
      if (done) break;
    }
    handleLine(buffer);
  } finally {
    reader.releaseLock();
  }
  if (!result) throw new Error('The response ended before an answer was ready.');
  return result;
}
