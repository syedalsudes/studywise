'use client';

import { Bot, FileText, GraduationCap, Layers3, PanelLeftClose, Plus, Trash2, X } from 'lucide-react';
import type { ChatSession, StudyDocument } from '@/lib/chat';

type ChatSidebarProps = {
  sessions: ChatSession[];
  documents: StudyDocument[];
  activeSessionId: string;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onSelectDocument: (document: StudyDocument) => void;
  onRemoveDocument: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onToggle: () => void;
};

export function ChatSidebar({ sessions, documents, activeSessionId, onNewChat, onSelectSession, onSelectDocument, onRemoveDocument, onDeleteSession, onToggle }: ChatSidebarProps) {
  return (
    <aside className="flex w-[272px] shrink-0 flex-col border-r border-[#333333]/12 bg-white p-3.5 max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-30 max-md:shadow-xl">
      <div className="mb-5 flex items-center justify-between px-1 pt-0.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#AA863D]/45 bg-white text-[#0E300E] shadow-sm"><Bot size={21} /></div>
          <div className="leading-tight"><span className="block text-[16px] font-semibold text-[#0E300E]">studywise</span><span className="block text-[11px] font-medium text-[#AA863D]">Study workspace</span></div>
        </div>
        <button type="button" onClick={onToggle} aria-label="Hide sidebar" className="grid h-9 w-9 place-items-center rounded-xl border border-[#333333]/12 text-[#0E300E]"><PanelLeftClose size={18} /></button>
      </div>
      <button type="button" onClick={onNewChat} className="mb-5 flex w-full items-center gap-2.5 rounded-xl border border-[#0E300E]/20 px-3.5 py-2.5 text-[14px] font-medium text-[#0E300E] shadow-sm hover:bg-[#E6E6FA]/25"><span className="grid h-7 w-7 place-items-center rounded-lg border border-[#AA863D]/35"><Plus size={16} /></span>New chat</button>
      <div className="mb-5 space-y-1.5">
        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#AA863D]">Your workspace</p>
        <div className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[14px] font-medium">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#333333]/12 text-[#0E300E]"><Layers3 size={16} /></span>
          Study materials
          <span className="ml-auto rounded-full border border-[#AA863D]/35 px-2.5 py-0.5 text-xs font-semibold text-[#0E300E]">{documents.length}</span>
        </div>
        {documents.length > 0 && (
          <div className="max-h-40 space-y-1 overflow-y-auto pl-8">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center rounded-lg text-[12px] text-[#333333]/75 hover:bg-[#E6E6FA]/35">
                <button type="button" onClick={() => onSelectDocument(doc)} title={`Go to ${doc.filename}`} className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left hover:text-[#0E300E]">
                  <FileText size={14} className="shrink-0 text-[#AA863D]" /><span className="truncate">{doc.filename}</span>
                </button>
                <button type="button" onClick={() => onRemoveDocument(doc.id)} aria-label={`Remove ${doc.filename}`} className="mr-1 grid h-6 w-6 shrink-0 place-items-center rounded text-[#333333]/55 hover:text-red-700"><X size={13} /></button>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2.5 px-2.5 py-2 text-[13px] text-[#333333]/65"><GraduationCap size={19} className="text-[#0E300E]" />Ask questions, revise, and learn</div>
      </div>
      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#AA863D]">Recent chats</p>
        {sessions.length ? sessions.map((session) => (
          <div key={session.id} className={`group flex items-center rounded-xl transition ${activeSessionId === session.id ? 'border border-[#AA863D]/50 bg-[#0E300E] text-white' : 'text-[#333333]/80 hover:bg-[#E6E6FA]/35'}`}>
            <button type="button" onClick={() => onSelectSession(session.id)} title={session.title} className="min-w-0 flex-1 truncate rounded-xl px-3 py-2.5 text-left text-[12px]">{session.title}</button>
            <button type="button" onClick={() => onDeleteSession(session.id)} aria-label={`Delete chat: ${session.title}`} title="Delete chat" className={`mr-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg opacity-60 hover:bg-red-50 hover:text-red-700 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 ${activeSessionId === session.id ? 'text-white' : 'text-[#667269]'}`}><Trash2 size={14} /></button>
          </div>
        )) : <p className="px-3 py-2 text-[11px] text-[#333333]/50">Your conversations will appear here.</p>}
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#333333]/12 p-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl border border-[#AA863D]/45 text-sm font-semibold text-[#0E300E]">S</span><div><p className="text-[13px] font-semibold">Studywise</p><p className="text-[11.5px] font-medium text-[#AA863D]">AI study assistant</p></div></div>
    </aside>
  );
}
