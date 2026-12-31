"use client";

import { useEffect, useState } from "react";
import api from "@/src/config/api";

type ProfileResponse = { success: boolean; data?: { email?: string; userId?: string } };
type SettingsTab = "Profile" | "Security" | "Sessions";

export default function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("Profile");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  useEffect(() => { api.get<ProfileResponse>("/auth/profile").then(({ data }) => { setEmail(data.data?.email ?? ""); setUserId(data.data?.userId ?? ""); }).catch(() => undefined); }, []);

  return <div className="grid gap-5"><div><h1 className="text-[25px] font-extrabold tracking-[-1px] text-[#173050] sm:text-[30px]">Settings</h1><p className="mt-1.5 text-[13px] text-[#728199]">Manage your profile and account preferences.</p></div><nav className="flex gap-5 border-b border-[#dfe5ed]" aria-label="Settings sections">{(["Profile", "Security", "Sessions"] as const).map((item) => <button type="button" key={item} className={`relative px-0.5 py-3 text-xs ${tab === item ? "font-extrabold text-[#1c3d67] after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-[#d5ad4d]" : "text-[#78879b] hover:text-[#1c3d67]"}`} aria-current={tab === item ? "page" : undefined} onClick={() => setTab(item)}>{item}</button>)}</nav>
    {tab === "Profile" ? <section className="max-w-[720px] rounded-[13px] border border-[#e3e8ef] bg-white p-5 sm:p-[22px]"><h2 className="mb-5 text-[17px] font-extrabold text-[#173050]">Profile information</h2><div className="grid max-w-[490px] gap-4"><label className="grid gap-2 text-[11px] font-bold text-[#40546d]">Account email<input className="h-[42px] rounded-lg border border-[#dfe5ed] bg-[#f9fafc] px-3 text-[11px] font-normal text-[#607187]" value={email || "Loading account…"} disabled /></label><label className="grid gap-2 text-[11px] font-bold text-[#40546d]">Account ID<input className="h-[42px] rounded-lg border border-[#dfe5ed] bg-[#f9fafc] px-3 text-[11px] font-normal text-[#607187]" value={userId || "Unavailable"} disabled /></label></div><p className="mt-4 text-[10px] leading-relaxed text-[#79879b]">Profile details are managed by your sign-in account.</p></section> : tab === "Security" ? <section className="max-w-[720px] rounded-[13px] border border-[#e3e8ef] bg-white p-5 sm:p-[22px]"><h2 className="mb-4 text-[17px] font-extrabold text-[#173050]">Security</h2><p className="text-[10px] leading-relaxed text-[#79879b]">Your workspace uses a private sign-in session. Sign out from your account to end access on this device.</p></section> : <section className="max-w-[720px] rounded-[13px] border border-[#e3e8ef] bg-white p-5 sm:p-[22px]"><h2 className="mb-4 text-[17px] font-extrabold text-[#173050]">Active sessions</h2><div className="flex items-center gap-3 border-t border-[#edf0f4] py-3.5"><span className="size-2 rounded-full bg-[#4c9a70]" /><span className="flex-1"><strong className="block text-[11px] text-[#263f5f]">This browser</strong><small className="mt-1 block text-[10px] text-[#8491a4]">Current session</small></span><span className="text-[10px] font-bold text-[#488662]">Active</span></div></section>}</div>;
}
