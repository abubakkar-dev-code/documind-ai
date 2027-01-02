import Image from "next/image";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh grid-cols-1 bg-[#f8f9fb] min-[761px]:grid-cols-[minmax(0,1.08fr)_minmax(420px,.92fr)]">
      <aside
        className="relative min-h-[160px] overflow-hidden bg-[#14243a] min-[761px]:min-h-svh"
        aria-label="Docmind Intelligence"
      >
        <Image
          src="/images/authImages/auth.webp"
          alt="Docmind Intelligence document illustration"
          fill
          priority
          sizes="(max-width: 760px) 100vw, 54vw"
          className="object-contain object-[center_4%]"
        />
        <div className="absolute bottom-7 left-7 hidden items-center gap-3 text-[13px] tracking-[.01em] text-white/80 min-[761px]:flex min-[761px]:bottom-[clamp(28px,5vh,56px)] min-[761px]:left-[clamp(28px,5vw,72px)]">
          <span className="h-px w-7 bg-[#c6a66b]" />
          <p>Clarity for every document.</p>
        </div>
      </aside>
      <section
        className="relative grid min-h-[calc(100svh-160px)] place-items-center bg-[#f8f9fb] px-[22px] pb-16 pt-8 sm:px-9 min-[761px]:min-h-svh min-[761px]:p-[clamp(32px,7vw,96px)]"
        aria-label="Account access"
      >
        <div className="my-auto w-full max-w-[420px]">{children}</div>
        <p className="absolute inset-x-6 bottom-5 m-0 text-center text-[11px] text-[#8993a1]">
          Secure access to your document workspace
        </p>
      </section>
    </main>
  );
}
