"use client";

import { useFetch } from "@/src/hooks/useFetch";
import authService from "@/src/service/authService";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";

import { z } from "zod";

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .min(2, "Name must be atleast 2 characters"),

  email: z.string().trim().email("Please enter the valid email"),

  password: z.string().min(8, "password must be atleast 8 characters"),
});
type RefisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { data, execute, loading, error } = useFetch(authService.register);
  const [formData, setFormData] = useState<RefisterFormData>({
    name: "",
    email: "",
    password: "",
  });
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  console.log("formData", formData);
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;

    const response = await execute(formData);

    if (response) {
      console.log("Registration successful", response);
      router.push("/login");
    }
  };
  return (
    <>
      <p className="auth-overline">A clearer way to work</p>
      <h1 className="auth-title">Create your account</h1>
      <p className="auth-description">
        Bring your documents together and make the important details easier to
        find.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field" htmlFor="name">
          Full name
          <input
            className="auth-input"
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            autoComplete="name"
            placeholder="Your name"
            required
          />
        </label>

        <label className="auth-field" htmlFor="email">
          Email address
          <input
            className="auth-input"
            id="email"
            name="email"
            value={formData.email}
            type="email"
            onChange={handleChange}
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </label>

        <label className="auth-field" htmlFor="password">
          Password
          <input
            className="auth-input"
            id="password"
            name="password"
            type="password"
            onChange={handleChange}
            value={formData.password}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            minLength={8}
            required
          />
        </label>
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border
               border-danger/20 bg-danger/10 p-3
               text-sm text-danger"
          >
            <span>{error}</span>
          </div>
        )}
        <button disabled={loading} className="auth-submit" type="submit">
          {loading && (
            <span
              className=" mr-5 h-5 w-5 animate-spin rounded-full
                 border-2 border-white/30 border-t-transparent"
            />
          )}

          {loading ? "Registering..." : "Register"}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}
