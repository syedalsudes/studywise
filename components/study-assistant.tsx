'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ChatComposer } from '@/components/chat-composer';
import { ChatSidebar } from '@/components/chat-sidebar';
import { ConversationView } from '@/components/conversation-view';
import { DeleteChatDialog } from '@/components/delete-chat-dialog';
import { streamChat } from '@/lib/chat-stream';
import { API_URL, INITIAL_GREETING, documentUrl, messageAnchor, type ChatMessage, type ChatSession, type StudyDocument } from '@/lib/chat';

const STORAGE_KEY = 'studywise-chat-sessions-v1';
const SESSION_KEY = 'studywise-active-session-v1';
const WORKSPACE_KEY = 'studywise-workspace-id-v1';
const DOCUMENTS_KEY = 'studywise-documents-v1';
const newSession = (): ChatSession => ({ id: crypto.randomUUID(), title: 'New conversation', messages: [INITIAL_GREETING] });

export function StudyAssistant() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState('');
  const [documents, setDocuments] = useState<StudyDocument[]>([]);
  const [pendingDocumentIds, setPendingDocumentIds] = useState<string[]>([]);
  const [workspaceId, setWorkspaceId] = useState('');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [busySessionId, setBusySessionId] = useState('');
  const [progress, setProgress] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteChatId, setDeleteChatId] = useState<string | null>(null);
  const [navigationTarget, setNavigationTarget] = useState<{ chatId: string; messageId: string } | null>(null);
  const [focusedDocumentId, setFocusedDocumentId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notice, setNotice] = useState('');
  const [dragging, setDragging] = useState(false);
  const pickerRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeSession = sessions.find((session) => session.id === activeId);
  const messages = activeSession?.messages ?? [INITIAL_GREETING];

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const loaded: ChatSession[] = saved ? JSON.parse(saved) : [];
      const sessionId = localStorage.getItem(SESSION_KEY);
      let workspace = localStorage.getItem(WORKSPACE_KEY);
      if (!workspace) { workspace = crypto.randomUUID(); localStorage.setItem(WORKSPACE_KEY, workspace); }
      setWorkspaceId(workspace);
      const savedDocuments = localStorage.getItem(DOCUMENTS_KEY);
      if (savedDocuments) setDocuments(JSON.parse(savedDocuments));
      if (loaded.length) {
        setSessions(loaded);
        setActiveId(loaded.some((session) => session.id === sessionId) ? sessionId! : loaded[0].id);
      } else {
        const first = newSession();
        setSessions([first]);
        setActiveId(first.id);
      }
    } catch {
      const first = newSession();
      setSessions([first]);
      setActiveId(first.id);
    }
  }, []);

  useEffect(() => {
    if (!sessions.length || !activeId) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    localStorage.setItem(SESSION_KEY, activeId);
    localStorage.setItem(DOCUMENTS_KEY, JSON.stringify(documents));
  }, [sessions, activeId, documents]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (!navigationTarget || activeId !== navigationTarget.chatId) return;
    const frame = requestAnimationFrame(() => {
      const element = document.getElementById(messageAnchor(navigationTarget.chatId, navigationTarget.messageId));
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setNavigationTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [activeId, navigationTarget]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
    }
  }, [input]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        startNewChat();
        textareaRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  function updateMessages(sessionId: string, updater: (old: ChatMessage[]) => ChatMessage[]) {
    setSessions((current) => current.map((session) => session.id === sessionId ? { ...session, messages: updater(session.messages) } : session));
  }

  function startNewChat() {
    const session = newSession();
    setSessions((current) => [session, ...current]);
    setActiveId(session.id);
    setInput('');
    setPendingDocumentIds([]);
    setFocusedDocumentId(null);
  }

  function openDocument(document: StudyDocument) {
    window.open(documentUrl(document.id, workspaceId), '_blank', 'noopener,noreferrer');
  }

  function selectDocument(document: StudyDocument) {
    setFocusedDocumentId(document.id);
    for (const session of sessions) {
      const index = session.messages.findIndex((message) => message.attachments?.some((file) => file.id === document.id));
      if (index >= 0) {
        setActiveId(session.id);
        setNavigationTarget({ chatId: session.id, messageId: session.messages[index].id ?? String(index) });
        if (window.innerWidth < 768) setSidebarOpen(false);
        return;
      }
    }
    for (const session of sessions) {
      const index = session.messages.findIndex((message) =>
        message.sourceDocuments?.some((file) => file.id === document.id) || message.sources?.includes(document.filename));
      if (index >= 0) {
        setActiveId(session.id);
        setNavigationTarget({ chatId: session.id, messageId: session.messages[index].id ?? String(index) });
        if (window.innerWidth < 768) setSidebarOpen(false);
        return;
      }
    }
    openDocument(document);
  }

  function deleteSession(sessionId: string) {
    const remaining = sessions.filter((session) => session.id !== sessionId);
    if (remaining.length === 0) {
      const replacement = newSession();
      setSessions([replacement]);
      setActiveId(replacement.id);
      setNotice('Chat deleted. A new conversation is ready.');
      return;
    }
    setSessions(remaining);
    if (activeId === sessionId) setActiveId(remaining[0].id);
    setNotice('Chat deleted.');
  }

  async function upload(files: FileList | null) {
    if (!files?.length || !workspaceId || uploading) return;
    setUploading(true);
    try {
    for (const file of Array.from(files)) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setNotice(`${file.name} is not a PDF file.`);
        continue;
      }
      const form = new FormData();
      form.append('file', file);
      try {
        const response = await fetch(`${API_URL}/api/documents/upload?session_id=${encodeURIComponent(workspaceId)}`, { method: 'POST', body: form });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'The PDF could not be processed.');
        setDocuments((current) => current.some((item) => item.id === data.document_id) ? current : [...current, { id: data.document_id, filename: data.filename, pageCount: data.page_count }]);
        setPendingDocumentIds((current) => current.includes(data.document_id) ? current : [...current, data.document_id]);
        setNotice(data.unreadable_pages?.length
          ? `${data.filename} is ready, but pages ${data.unreadable_pages.join(', ')} could not be read.`
          : `${data.filename} is ready to attach to your next message.`);
      } catch (error) {
        setNotice(error instanceof Error ? error.message : 'The backend could not process this PDF. Check that the API is running.');
      }
    }
    } finally {
      setUploading(false);
    }
  }

  async function send(text = input) {
    const question = text.trim();
    if (!question || busy || uploading || !activeSession) return;
    const sessionId = activeSession.id;
    const history = activeSession.messages.slice(1);
    const attachments = documents.filter((document) => pendingDocumentIds.includes(document.id));
    const messageId = crypto.randomUUID();
    const refersToDocument = /\b(this|that|the|uploaded|attached|previous)\s+(pdf|document|file|notes)\b|\b(summarize|summarise|explain)\s+(it|this|that)\b|\b(key points|main idea|more detail|continue)\b/i.test(question);
    const previousAttachment = [...history].reverse().find((message) => message.role === 'user' && message.attachments?.length)?.attachments ?? [];
    const focusedDocument = documents.find((document) => document.id === focusedDocumentId);
    const contextDocuments = attachments.length ? attachments : refersToDocument ? (focusedDocument ? [focusedDocument] : previousAttachment) : [];
    const documentIds = contextDocuments.map((document) => document.id);
    const sentDocumentIds = new Set(attachments.map((document) => document.id));
    setPendingDocumentIds((current) => current.filter((id) => !sentDocumentIds.has(id)));
    if (attachments.length) {
      setFocusedDocumentId(attachments.length === 1 ? attachments[0].id : null);
      setDocuments((current) => current.map((document) => sentDocumentIds.has(document.id) ? { ...document, chatId: sessionId, messageId } : document));
    }
    setInput('');
    updateMessages(sessionId, (current) => [...current, { id: messageId, role: 'user', content: question, ...(attachments.length ? { attachments } : {}) }]);
    setBusy(true);
    setBusySessionId(sessionId);
    setProgress('Starting your request');
    try {
      const data = await streamChat({
        question, session_id: workspaceId, document_ids: documentIds,
        history: history.slice(-16).map(({ role, content }) => ({ role, content })),
      }, setProgress);
      updateMessages(sessionId, (current) => [...current, { id: crypto.randomUUID(), role: 'assistant', content: data.answer, sources: data.sources, sourceDocuments: data.source_documents }]);
      setSessions((current) => current.map((session) => session.id === sessionId && session.title === 'New conversation' ? { ...session, title: question.slice(0, 46) } : session));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not connect to the Studywise API.';
      updateMessages(sessionId, (current) => [...current, { role: 'assistant', content: `I couldn’t answer that right now. ${message}` }]);
    } finally {
      setBusy(false);
      setBusySessionId('');
      setProgress('');
    }
  }

  async function removeDocument(documentId: string) {
    try {
      const response = await fetch(`${API_URL}/api/documents/${encodeURIComponent(documentId)}?session_id=${encodeURIComponent(workspaceId)}`, { method: 'DELETE' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Could not remove the document.');
      }
      setDocuments((current) => current.filter((doc) => doc.id !== documentId));
      if (focusedDocumentId === documentId) setFocusedDocumentId(null);
      setPendingDocumentIds((current) => current.filter((id) => id !== documentId));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not remove this PDF.');
    }
  }

  return <main className="relative flex h-dvh w-full overflow-hidden bg-white text-[#333333]" onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={(event) => { if (event.currentTarget === event.target) setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); void upload(event.dataTransfer.files); }}>
    {dragging && <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center bg-[#0E300E]/10 backdrop-blur-[2px]"><div className="rounded-2xl border-2 border-dashed border-[#AA863D] bg-white px-9 py-7 text-center shadow-xl"><p className="text-[15px] font-semibold text-[#0E300E]">Drop your PDF files here</p><p className="mt-1 text-xs text-[#333333]/65">Your PDFs will be added to this conversation</p></div></div>}
    {sidebarOpen && <ChatSidebar sessions={sessions} documents={documents} activeSessionId={activeId} onNewChat={startNewChat} onSelectSession={(id) => { setActiveId(id); setFocusedDocumentId(null); }} onSelectDocument={selectDocument} onRemoveDocument={(id) => void removeDocument(id)} onDeleteSession={setDeleteChatId} onToggle={() => setSidebarOpen(false)} />}
    <section className="flex min-w-0 flex-1 flex-col bg-white">
      {!sidebarOpen && <div className="flex h-12 shrink-0 items-center border-b border-[#333333]/10 px-4"><button type="button" onClick={() => setSidebarOpen(true)} aria-label="Show sidebar" className="rounded-lg border border-[#333333]/15 px-3 py-1.5 text-xs text-[#0E300E]"><Menu size={16} /></button><span className="ml-3 text-sm font-semibold text-[#0E300E]">Studywise</span></div>}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5">
        <div className={`mx-auto flex w-full max-w-3xl flex-col ${messages.length <= 1 ? 'min-h-full justify-center py-12' : 'py-8'}`}>
          <ConversationView chatId={activeId} messages={messages} busy={busy && busySessionId === activeId} progress={progress} onPrompt={(prompt) => void send(prompt)} onOpenDocument={openDocument} />
        </div>
      </div>
      <ChatComposer input={input} busy={busy || uploading} uploading={uploading} documents={documents.filter((document) => pendingDocumentIds.includes(document.id))} textareaRef={textareaRef} pickerRef={pickerRef} onInput={setInput} onSend={() => void send()} onUpload={(files) => void upload(files)} onRemove={(id) => void removeDocument(id)} />
    </section>
    {deleteChatId && <DeleteChatDialog title={sessions.find((session) => session.id === deleteChatId)?.title ?? 'this chat'} onCancel={() => setDeleteChatId(null)} onConfirm={() => { deleteSession(deleteChatId); setDeleteChatId(null); }} />}
    {notice && <div role="status" className="fixed bottom-5 right-5 z-40 flex max-w-[min(92vw,28rem)] items-center gap-3 rounded-xl border border-[#AA863D]/55 bg-white px-4 py-3 text-[13px] font-medium text-[#0E300E] shadow-lg"><span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#AA863D]" /><span>{notice}</span><button type="button" aria-label="Dismiss" onClick={() => setNotice('')} className="text-[#333333]/60 hover:text-[#0E300E]"><X size={15} /></button></div>}
  </main>;
}
