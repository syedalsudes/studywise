'use client';

import { useEffect, useRef } from 'react';

type DeleteChatDialogProps = {
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteChatDialog({ title, onCancel, onConfirm }: DeleteChatDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => { event.preventDefault(); onCancel(); }}
      aria-labelledby="delete-chat-title"
      aria-describedby="delete-chat-description"
      className="m-auto w-[min(90vw,400px)] rounded-2xl border border-[#333333]/15 bg-white p-6 text-[#333333] shadow-xl backdrop:bg-black/35"
    >
      <h2 id="delete-chat-title" className="text-lg font-semibold text-[#0E300E]">Delete chat?</h2>
      <p id="delete-chat-description" className="mt-2 text-sm leading-6">
        Delete “{title}”? This chat will be removed from your history.
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" autoFocus onClick={onCancel} className="rounded-xl border border-[#333333]/20 px-4 py-2 text-sm font-medium">Cancel</button>
        <button type="button" onClick={onConfirm} className="rounded-xl bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800">Delete chat</button>
      </div>
    </dialog>
  );
}
