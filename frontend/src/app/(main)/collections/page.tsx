import Link from "next/link";

const data = [
  ["P", "border-[#54758f] bg-[#e8eef2] text-[#54758f]", "Product research", "12 documents", "A home for market notes, plans, and product decisions."],
  ["C", "border-[#927b4c] bg-[#f2eee2] text-[#927b4c]", "Customer insights", "8 documents", "Interviews and feedback from the people using the product."],
  ["H", "border-[#587361] bg-[#eaf0e9] text-[#587361]", "Company handbook", "6 documents", "The practical details of working together."],
  ["A", "border-[#a46758] bg-[#f4eae5] text-[#a46758]", "Archive", "4 documents", "Older material kept close for reference."],
];

export default function CollectionsPage() {
  return <div><div className="mb-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"><div><h1 className="text-[28px] font-semibold tracking-[-1.1px] text-[#173050] sm:text-[32px]">Collections</h1><p className="mt-1.5 text-[13px] text-[#728199]">Related documents, gathered together.</p></div><button type="button" className="inline-flex min-h-[42px] items-center rounded-lg bg-[#192f50] px-4 text-xs font-bold text-white hover:bg-[#28466d]">＋ New collection</button></div><div className="border-t border-[#dce3ec]">{data.map(([mark, tone, name, count, description]) => <Link href="/collections" key={name} className="group flex min-h-[76px] items-center gap-3.5 border-b border-[#e4e9f0] transition-colors hover:bg-white/70"><span className={`grid size-8 flex-none place-items-center rounded-full border font-serif text-xs ${tone}`}>{mark}</span><span className="min-w-0 flex-1"><strong className="block truncate text-[11px] font-bold text-[#263f5f]">{name}</strong><span className="mt-1 block text-[10px] leading-relaxed text-[#8996a8]">{description}</span></span><span className="hidden shrink-0 text-[10px] text-[#8996a8] sm:block">{count}</span><span className="shrink-0 text-sm text-[#9ba4b2] group-hover:text-[#315b8a]">↗</span></Link>)}</div></div>;
}
