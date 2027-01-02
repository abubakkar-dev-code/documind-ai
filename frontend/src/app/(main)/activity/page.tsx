"use client";

import Link from "next/link";
import { useFetch } from "@/src/hooks/useFetch";
import chatService, { type ChatConversation } from "@/src/service/chatService";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

function activityDate(value?: string) {
  if (!value) return "Activity time unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Activity time unavailable" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function ActivityPage() {
  const list = useFetch(chatService.getConversations, { successToast: false });
  const rename = useFetch(chatService.renameConversation, { successToast: false });
  const remove = useFetch(chatService.deleteConversation, { successToast: false });
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [busyId, setBusyId] = useState("");
  const executeList = list.execute;

  const refresh = useCallback(async () => {
    const result = await executeList();
    if (result) setConversations([...result].sort((a, b) => new Date(b.lastMessage ?? b.updatedAt ?? b.createdAt ?? 0).getTime() - new Date(a.lastMessage ?? a.updatedAt ?? a.createdAt ?? 0).getTime()));
  }, [executeList]);
  useEffect(() => {
    let active = true;
    void executeList().then((result) => {
      if (active && result) setConversations([...result].sort((a, b) => new Date(b.lastMessage ?? b.updatedAt ?? b.createdAt ?? 0).getTime() - new Date(a.lastMessage ?? a.updatedAt ?? a.createdAt ?? 0).getTime()));
    });
    return () => { active = false; };
  }, [executeList]);

  async function saveRename(conversation: ChatConversation) {
    const nextTitle = title.trim();
    if (!nextTitle) { toast.error("Enter a conversation title."); return; }
    if (nextTitle.length > 120) { toast.error("Conversation titles must be 120 characters or fewer."); return; }
    if (busyId) return;
    setBusyId(conversation._id);
    const updated = await rename.execute(conversation._id, nextTitle);
    if (updated) {
      setConversations((current) => current.map((item) => item._id === conversation._id ? { ...item, ...updated } : item));
      setEditing(null); toast.success("Conversation renamed.");
    }
    setBusyId("");
  }

  async function deleteConversation(conversation: ChatConversation) {
    if (!window.confirm(`Delete “${conversation.title}”? This will not delete the document.`)) return;
    if (busyId) return;
    setBusyId(conversation._id);
    const deleted = await remove.execute(conversation._id);
    if (deleted !== null) setConversations((current) => current.filter((item) => item._id !== conversation._id));
    setBusyId("");
  }

  const loading = list.loading && conversations.length === 0;
  return <div><div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-[25px] font-extrabold tracking-[-1px] text-[#173050] sm:text-[30px]">Chat History</h1><p className="mt-1.5 text-[13px] text-[#728199]">Return to your previous conversations.</p></div><Link href="/assistant" className="inline-flex min-h-[42px] items-center rounded-lg border border-[#dfe5ed] bg-white px-4 text-xs font-bold text-[#1b3557] hover:bg-[#f5f8fc]">＋ New chat</Link></div><section className="overflow-hidden rounded-[13px] border border-[#e3e8ef] bg-white"><header className="flex items-center justify-between border-b border-[#edf0f4] px-5 py-4"><h2 className="text-[17px] font-extrabold text-[#173050]">Conversations</h2><span className="text-[10px] text-[#78879b]">{conversations.length} {conversations.length === 1 ? "chat" : "chats"}</span></header>
    {loading ? <div className="flex min-h-[250px] items-center justify-center text-xs text-[#75849b]" role="status">Loading conversations…</div> : list.error && conversations.length === 0 ? <div className="flex min-h-[250px] flex-col items-center justify-center px-5 py-8 text-center" role="alert"><p className="text-xs text-[#934c43]">{list.error}</p><button type="button" onClick={() => void refresh()} className="mt-3 text-xs font-bold text-[#24466f]">Try again</button></div> : conversations.length === 0 ? <div className="flex min-h-[250px] flex-col items-center justify-center px-5 py-8 text-center"><span className="grid size-11 place-items-center rounded-xl bg-[#edf2f8] text-xl text-[#214a7b]">◷</span><h3 className="mb-1 mt-3 text-lg font-bold text-[#173050]">No conversations yet</h3><p className="mb-4 text-xs text-[#75849b]">Your saved document conversations will appear here.</p><Link href="/assistant" className="inline-flex min-h-[38px] items-center rounded-lg bg-[#192f50] px-4 text-[11px] font-bold text-white hover:bg-[#28466d]">Start a chat</Link></div> : <div className="divide-y divide-[#edf0f4]">{conversations.map((conversation) => <article key={conversation._id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1">{editing === conversation._id ? <form onSubmit={(event) => { event.preventDefault(); void saveRename(conversation); }} className="flex gap-2"><input autoFocus maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} aria-label="Conversation title" className="h-9 min-w-0 flex-1 rounded-lg border border-[#dce3ec] px-3 text-xs text-[#203751] outline-none focus:border-[#8ba2a4]"/><button disabled={busyId === conversation._id} className="rounded-lg bg-[#192f50] px-3 text-[10px] font-bold text-white">Save</button><button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-[#dfe5ed] px-3 text-[10px] font-bold text-[#50647e]">Cancel</button></form> : <><Link href={`/assistant?conversation=${encodeURIComponent(conversation._id)}`} className="block truncate text-xs font-bold text-[#263f5f] hover:underline">{conversation.title}</Link><p className="mt-1 text-[10px] text-[#8996a8]">Last active {activityDate(conversation.lastMessage ?? conversation.updatedAt ?? conversation.createdAt)}</p></>}</div><div className="flex gap-2"><Link href={`/assistant?conversation=${encodeURIComponent(conversation._id)}`} className="inline-flex min-h-8 items-center rounded-lg border border-[#dfe5ed] px-3 text-[10px] font-bold text-[#24466f] hover:bg-[#f5f8fc]">Open</Link>{editing !== conversation._id && <><button type="button" onClick={() => { setTitle(conversation.title); setEditing(conversation._id); }} disabled={Boolean(busyId)} className="rounded-lg border border-[#dfe5ed] px-3 text-[10px] font-bold text-[#50647e] disabled:opacity-50">Rename</button><button type="button" onClick={() => void deleteConversation(conversation)} disabled={Boolean(busyId)} className="rounded-lg border border-[#efdfdc] px-3 text-[10px] font-bold text-[#934c43] disabled:opacity-50">{busyId === conversation._id ? "Deleting…" : "Delete"}</button></>}</div></article>)}</div>}</section></div>;
}
