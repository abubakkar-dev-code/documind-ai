"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { title: "Dashboard", path: "/dashboard", icon: "▦" },
  { title: "My Documents", path: "/documents", icon: "▤" },
  { title: "AI Chat", path: "/assistant", icon: "✦" },
  { title: "Chat History", path: "/activity", icon: "◷" },
  { title: "Settings", path: "/settings", icon: "⚙" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="relative z-20 flex w-full flex-col border-b border-[#314767] bg-[#192f50] px-3 py-3 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-[200px] lg:border-b-0 lg:border-r lg:px-4 lg:py-7">
      <Link href="/dashboard" className="mb-3 flex items-center gap-2.5 px-2 lg:mb-10" aria-label="Docmind home">
        <span className="grid size-8 place-items-center rounded-[11px] bg-[#e0bb61] text-xl text-[#18304f] lg:size-10">✦</span>
        <span><strong className="block text-base font-extrabold tracking-[-.7px]">Docmind</strong><small className="mt-0.5 block text-[9px] tracking-[.11em] text-[#a9b6c9]">INTELLIGENCE</small></span>
      </Link>
      <p className="mb-2 hidden px-3 text-[9px] font-bold tracking-[.12em] text-[#a5b2c5] lg:block">YOUR WORKSPACE</p>
      <nav className="flex gap-1 overflow-x-auto lg:grid lg:gap-1.5" aria-label="Main navigation">
        {links.map((link) => {
          const active = pathname === link.path || (link.path !== "/dashboard" && pathname.startsWith(`${link.path}/`));
          return <Link key={link.path} href={link.path} aria-current={active ? "page" : undefined} className={`flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] transition-colors lg:gap-3 lg:px-3 lg:text-xs ${active ? "bg-[#344e74] font-bold text-white" : "text-[#b7c3d3] hover:bg-[#253e62] hover:text-white"}`}><span className={`grid size-4 place-items-center text-sm ${active ? "text-[#e2c16c]" : "text-[#b7c3d3]"}`} aria-hidden="true">{link.icon}</span>{link.title}</Link>;
        })}
      </nav>
      <div className="mt-auto hidden lg:block">
        <div className="border-t border-[#314767] px-2 pb-5 pt-4"><strong className="text-xs">Private workspace</strong><p className="my-2 text-[10px] leading-relaxed text-[#b9c5d4]">Your documents are available from your account.</p><Link href="/documents" className="text-[10px] font-bold text-[#e4c66f]">Manage PDFs ↗</Link></div>
        <div className="flex items-center gap-2.5 border-t border-[#314767] px-2 pt-4"><span className="grid size-8 place-items-center rounded-full bg-[#e2c879] text-[10px] font-bold text-[#18304f]">P</span><span><strong className="block text-[11px]">Personal</strong><small className="mt-0.5 block text-[9px] text-[#b7c3d3]">Workspace</small></span></div>
      </div>
    </aside>
  );
}
