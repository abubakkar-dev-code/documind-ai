import { Suspense } from "react";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <AuthRedirect />
    </Suspense>
  );
}

async function AuthRedirect(): Promise<ReactNode> {
  const token = (await cookies()).get("access_token")?.value;
  redirect(token ? "/dashboard" : "/login");
}
