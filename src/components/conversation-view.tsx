'use client';

import { Bot, BookOpen, FileText, FlaskConical } from 'lucide-react';
import { MarkdownContent } from '@/components/markdown-content';
import { messageAnchor, type ChatMessage, type StudyDocument } from '@/lib/chat';

const prompts = [
  { label: 'Explain a tricky concept', prompt: 'Explain a difficult concept I am learning in simple terms.', icon: BookOpen },
  { label: 'Help me study', prompt: 'Help me create a focused study plan for today.', icon: FileText },
  { label: 'Quiz me', prompt: 'Give me a short general knowledge quiz, one question at a time.', icon: FlaskConical },
];

type ConversationViewProps = {
  chatId: string;
  messages: ChatMessage[];
  busy: boolean;
  progress: string;
  onPrompt: (prompt: string) => void;
  onOpenDocument: (document: StudyDocument) => void;
};

export function ConversationView({ chatId, messages, busy, progress, onPrompt, onOpenDocument }: ConversationViewProps) {
  if (messages.length <= 1) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#AA863D]/50 bg-white text-[#0E300E] shadow-sm"><Bot size={32} strokeWidth={1.9} /></div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#AA863D]">Studywise Assistant</p>
        <h1 className="text-[30px] font-semibold tracking-tight text-[#333333] sm:text-[36px]">What would you like<br className="sm:hidden" /> to learn today?</h1>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-[#333333]/75">Ask about anything. Add your course PDFs when you want me to use your own study materials too.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {prompts.map(({ label, prompt, icon: Icon }) => <button type="button" key={label} onClick={() => onPrompt(prompt)} className="flex items-center gap-2.5 rounded-xl border border-[#333333]/15 bg-white px-4 py-2.5 text-[14px] font-medium text-[#333333] shadow-sm transition hover:border-[#0E300E] hover:bg-[#E6E6FA]/25"><span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#AA863D]/35 bg-white text-[#0E300E]"><Icon size={15} strokeWidth={2.1} /></span>{label}</button>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {messages.slice(1).map((message, index) => message.role === 'user' ? (
        <div id={messageAnchor(chatId, message.id ?? String(index + 1))} key={`${index}-${message.content.slice(0, 20)}`} className="flex justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-[#0E300E]/15 bg-[#E6E6FA] px-4 py-3 text-[15px] leading-relaxed text-[#333333]">
            {message.attachments?.length ? <div className="mb-2 flex flex-wrap gap-1.5">{message.attachments.map((file) => <button type="button" key={file.id} onClick={() => onOpenDocument(file)} title="Open PDF" className="inline-flex items-center gap-1.5 rounded-lg border border-[#AA863D]/35 bg-white/80 px-2 py-1 text-xs text-[#0E300E] hover:underline"><FileText size={13} className="text-[#AA863D]" />{file.filename}</button>)}</div> : null}
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        </div>
      ) : (
        <div id={messageAnchor(chatId, message.id ?? String(index + 1))} key={`${index}-${message.content.slice(0, 20)}`} className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#AA863D]/45 bg-white text-[#0E300E] shadow-sm"><Bot size={19} strokeWidth={2} /></div>
          <div className="min-w-0 flex-1 rounded-2xl border border-[#333333]/10 bg-white px-4 py-3">
            <div className="mb-1 flex items-center gap-2"><span className="text-xs font-semibold text-[#0E300E]">Studywise</span><span className="h-1 w-1 rounded-full bg-[#AA863D]" /><span className="text-[11px] text-[#AA863D]">AI Tutor</span></div>
            <MarkdownContent content={message.content} />
            {message.sourceDocuments?.length ? <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#333333]/10 pt-2 text-[11px] text-[#5b6c5e]">Sources {message.sourceDocuments.map((file) => <button key={file.id} type="button" onClick={() => onOpenDocument(file)} className="inline-flex items-center gap-1 rounded-md border border-[#AA863D]/30 px-2 py-1 hover:underline"><FileText size={12} />{file.filename}</button>)}</div> : message.sources?.length ? <div className="mt-3 border-t border-[#333333]/10 pt-2 text-[11px] text-[#5b6c5e]">Sources {message.sources.join(', ')}</div> : null}
          </div>
        </div>
      ))}
      {busy && <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-xl border border-[#AA863D]/45 text-[#0E300E]"><Bot size={19} /></div><div role="status" aria-live="polite" className="rounded-xl border border-[#333333]/10 px-4 py-3"><p className="flex items-center gap-2 text-sm font-semibold text-[#0E300E]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#AA863D]" />Thinking</p><p className="mt-1 text-xs text-[#333333]/65">{progress || 'Starting your request'}</p></div></div>}
    </div>
  );
}
