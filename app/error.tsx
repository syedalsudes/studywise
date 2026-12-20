'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-white px-6 text-center text-[#333333]">
      <div className="max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#AA863D]">Studywise</p>
        <h1 className="mt-3 text-2xl font-semibold text-[#0E300E]">Something went wrong</h1>
        <p className="mt-2 text-sm leading-6 text-[#333333]/70">This page hit an unexpected error. Try loading it again.</p>
        <button type="button" onClick={reset} className="mt-5 rounded-xl bg-[#0E300E] px-4 py-2 text-sm font-medium text-white">Try again</button>
      </div>
    </main>
  );
}
