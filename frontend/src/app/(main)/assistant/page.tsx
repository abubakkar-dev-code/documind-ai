"use client";

import Link from "next/link";
import { useState } from "react";

export default function AssistantPage() {
  const [question, setQuestion] = useState("");
  const [notice, setNotice] = useState("");
  return <div className="grid gap-5">
    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-[25px] font-extrabold tracking-[-1px] text-[#173050] sm:text-[30px]">AI Chat</h1><p className="mt-1.5 text-[13px] text-[#728199]">Ask questions about your documents.</p></div><button type="button" className="inline-flex min-h-[42px] items-center rounded-lg border border-[#dfe5ed] bg-white px-4 text-xs font-bold text-[#1b3557] hover:bg-[#f5f8fc]" onClick={() => { setQuestion(""); setNotice(""); }}>＋ New chat</button></div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,.85fr)]">
      <section className="overflow-hidden rounded-[13px] border border-[#e3e8ef] bg-white"><header className="border-b border-[#edf0f4] px-5 pb-4 pt-5"><h2 className="text-[17px] font-extrabold tracking-tight text-[#173050]">Document conversation</h2><p className="mt-1 text-[11px] text-[#728199]">Illustrative AI chat — no live model connected</p></header><div className="flex min-h-[250px] flex-col items-center justify-center bg-[#fbfcfe] p-5 text-center sm:min-h-[315px]"><span className="grid size-11 place-items-center rounded-xl bg-[#edf2f8] text-[23px] text-[#214a7b]">✦</span><h3 className="mt-3 text-lg font-bold text-[#173050]">What would you like to know?</h3><p className="mb-4 mt-1 text-xs text-[#75849b]">Upload a PDF to choose a document for this conversation.</p><Link href="/documents" className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#dfe5ed] px-4 text-[11px] font-bold text-[#24466f] hover:bg-[#f5f8fc]">Open document library</Link></div><form className="flex gap-2.5 border-t border-[#edf0f4] p-3 sm:p-4" onSubmit={(event) => { event.preventDefault(); setNotice("Chat answers aren’t connected yet."); }}><input className="h-11 min-w-0 flex-1 rounded-lg border border-[#dce3ec] px-3 text-xs text-[#203751] outline-none focus:border-[#8ba2a4]" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question about your document…" aria-label="Ask a question about your document" required /><button type="submit" className="min-h-11 rounded-lg bg-[#192f50] px-4 text-xs font-bold text-white hover:bg-[#28466d]">Send</button></form>{notice && <p className="px-4 pb-3 text-[10px] text-[#697b92]" role="status">{notice}</p>}</section>
      <aside className="rounded-[13px] border border-[#e3e8ef] bg-white p-5"><h2 className="text-[17px] font-extrabold tracking-tight text-[#173050]">Document context</h2><p className="mb-4 mt-3 text-[10px] leading-relaxed text-[#79879b]">Upload and connect a document to use it as context for your questions.</p><Link href="/documents" className="flex min-h-10 items-center justify-center rounded-lg border border-[#dfe5ed] text-[11px] font-bold text-[#24466f] hover:bg-[#f5f8fc]">Open document library</Link></aside>
    </div>
  </div>;
}
