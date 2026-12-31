"use client";

import { useFetch } from "@/src/hooks/useFetch";
import authService from "@/src/service/authService";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { execute, loading, error } = useFetch(authService.register);
  const [formData, setFormData] = useState<RegisterFormData>({ name: "", email: "", password: "" });
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => { const { name, value } = event.target; setFormData((current) => ({ ...current, [name]: value })); };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (loading) return; const parsed = registerSchema.safeParse(formData); if (!parsed.success) return; const response = await execute(parsed.data); if (response) router.push("/login"); };

  return <>
    <p className="mb-4 text-[13px] font-semibold text-[#806b43]">A clearer way to work</p>
    <h1 className="m-0 text-[clamp(32px,3vw,42px)] font-bold leading-[1.12] tracking-[-.055em] text-[#14243a]">Create your account</h1>
    <p className="mb-8 mt-3 text-[15px] leading-relaxed text-[#5f6b7a]">Bring your documents together and make the important details easier to find.</p>
    <form className="grid gap-[19px]" onSubmit={handleSubmit}>
      <label className="grid gap-2 text-[13px] font-semibold text-[#26354a]" htmlFor="name">Full name<input className="h-[52px] w-full rounded-lg border border-[#d9dfe8] bg-white px-[15px] text-[15px] font-normal text-[#14243a] outline-none transition placeholder:text-[#8993a1] hover:border-[#aeb8c6] focus-visible:border-[#927747] focus-visible:ring-[3px] focus-visible:ring-[#c6a66b]/20" id="name" name="name" type="text" value={formData.name} onChange={handleChange} autoComplete="name" placeholder="Your name" required /></label>
      <label className="grid gap-2 text-[13px] font-semibold text-[#26354a]" htmlFor="email">Email address<input className="h-[52px] w-full rounded-lg border border-[#d9dfe8] bg-white px-[15px] text-[15px] font-normal text-[#14243a] outline-none transition placeholder:text-[#8993a1] hover:border-[#aeb8c6] focus-visible:border-[#927747] focus-visible:ring-[3px] focus-visible:ring-[#c6a66b]/20" id="email" name="email" value={formData.email} type="email" onChange={handleChange} autoComplete="email" placeholder="you@company.com" required /></label>
      <label className="grid gap-2 text-[13px] font-semibold text-[#26354a]" htmlFor="password">Password<input className="h-[52px] w-full rounded-lg border border-[#d9dfe8] bg-white px-[15px] text-[15px] font-normal text-[#14243a] outline-none transition placeholder:text-[#8993a1] hover:border-[#aeb8c6] focus-visible:border-[#927747] focus-visible:ring-[3px] focus-visible:ring-[#c6a66b]/20" id="password" name="password" type="password" onChange={handleChange} value={formData.password} autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required /></label>
      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      <button disabled={loading} className="mt-1.5 inline-flex min-h-[52px] items-center justify-center rounded-lg bg-[#14243a] text-[15px] font-semibold text-white transition hover:bg-[#223b60] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#927747] disabled:cursor-wait disabled:opacity-70" type="submit">{loading && <span className="mr-3 size-5 animate-spin rounded-full border-2 border-white/30 border-t-transparent" />}{loading ? "Creating account…" : "Create account"}</button>
    </form>
    <p className="mt-[26px] text-center text-sm leading-relaxed text-[#5f6b7a]">Already have an account? <Link className="font-bold text-[#14243a] underline decoration-[#c6a66b] underline-offset-4" href="/login">Sign in</Link></p>
  </>;
}
