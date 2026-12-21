import Image from "next/image";
import type { ReactNode } from "react";
import "./auth.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-shell">
      <aside className="auth-visual" aria-label="Docmind Intelligence">
        <Image
          src="/images/authImages/auth.webp"
          alt="Docmind Intelligence document illustration"
          fill
          priority
          sizes="(max-width: 760px) 100vw, 54vw"
          className="auth-visual-image"
        />
        <div className="auth-visual-caption">
          <span className="auth-caption-rule" />
          <p>Clarity for every document.</p>
        </div>
      </aside>
      <section className="auth-content" aria-label="Account access">
        <div className="auth-content-inner">{children}</div>
        <p className="auth-legal">Secure access to your document workspace</p>
      </section>
    </main>
  );
}
