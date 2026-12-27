'use client';

import { ArrowUp, FileText, Paperclip, X } from 'lucide-react';
import type { RefObject } from 'react';
import type { StudyDocument } from '@/lib/chat';

type ChatComposerProps = {
  input: string;
  busy: boolean;
  uploading: boolean;
  documents: StudyDocument[];
  textareaRef: RefObject<HTMLTextAreaElement>;
  pickerRef: RefObject<HTMLInputElement>;
  onInput: (value: string) => void;
  onSend: () => void;
  onUpload: (files: FileList | null) => void;
  onRemove: (id: string) => void;
};

export function ChatComposer({ input, busy, uploading, documents, textareaRef, pickerRef, onInput, onSend, onUpload, onRemove }: ChatComposerProps) {
  return <div className="shrink-0 bg-white px-5 pb-5 pt-2"><div className="mx-auto w-full max-w-3xl"><div className="rounded-2xl border border-[#AA863D] bg-white p-3.5 shadow-sm transition focus-within:border-[#0E300E] focus-within:ring-2 focus-within:ring-[#AA863D]/25">
    {documents.length > 0 && <div className="mb-3 flex flex-wrap gap-2">{documents.map((doc) => <span key={doc.id} className="inline-flex items-center gap-2 rounded-lg border border-[#AA863D]/45 bg-white px-2.5 py-1 text-xs font-medium text-[#0E300E]"><FileText size={14} className="text-[#AA863D]" /><span className="max-w-[190px] truncate">{doc.filename}</span><button type="button" aria-label={`Remove ${doc.filename}`} onClick={() => onRemove(doc.id)} className="text-[#333333]/60 hover:text-[#0E300E]"><X size={13} /></button></span>)}</div>}
    <textarea ref={textareaRef} value={input} onChange={(event) => onInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); onSend(); } }} placeholder="Ask me anything — or ask about your study materials..." rows={1} className="w-full resize-none bg-transparent text-[15px] leading-6 text-[#333333] outline-none placeholder:text-[#333333]/45" />
    <div className="mt-3 flex items-center justify-between border-t border-[#333333]/10 pt-2.5"><button type="button" disabled={uploading} onClick={() => pickerRef.current?.click()} className="flex items-center gap-2 rounded-xl border border-[#333333]/15 bg-white px-3 py-1.5 text-[13px] font-medium text-[#0E300E] transition hover:border-[#AA863D] hover:bg-[#E6E6FA]/25 disabled:opacity-50"><Paperclip size={15} className="text-[#AA863D]" />Attach PDF</button>{uploading && <span role="status" className="text-xs text-[#5b6c5e]">Reading PDF pages…</span>}<button type="button" disabled={!input.trim() || busy} onClick={onSend} title="Send message" aria-label="Send message" className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#AA863D]/60 bg-[#0E300E] text-white shadow-sm transition hover:bg-[#0E300E]/90 disabled:opacity-35"><ArrowUp size={18} strokeWidth={2.2} /></button></div>
    <input ref={pickerRef} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(event) => { onUpload(event.target.files); event.currentTarget.value = ''; }} />
  </div><p className="mt-2.5 text-center text-[11.5px] text-[#333333]/60">AI responses can make mistakes. Check important information and source material.</p></div></div>;
}
