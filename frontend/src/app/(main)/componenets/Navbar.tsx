"use client";

import { usePathname } from "next/navigation";

const titles: Record<string, string> = {
  dashboard: "Dashboard",
  documents: "My Documents",
  assistant: "AI Chat",
  collections: "Collections",
  activity: "Chat History",
  settings: "Settings",
};

export default function Navbar() {
  const pathname = usePathname();
  const title = titles[pathname.split("/")[1]] ?? "Workspace";

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#e7ebf1] bg-white px-4 sm:px-6 lg:h-[74px] lg:px-7">
      <div className="flex items-center gap-2 text-xs text-[#738198]">
        <span>Workspace</span>
        <span aria-hidden="true">/</span>
        <b className="font-bold text-[#1d2f4a]">{title}</b>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden text-[11px] text-[#75849b] sm:block">
          Personal workspace
        </span>
        <span
          className="grid size-8 place-items-center rounded-full bg-[#e2c879] text-xs font-bold text-[#18304f]"
          aria-label="Signed in"
        >
          P
        </span>
      </div>
    </header>
  );
}
