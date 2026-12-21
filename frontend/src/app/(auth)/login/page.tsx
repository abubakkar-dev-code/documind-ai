"use client";

import { useFetch } from "@/src/hooks/useFetch";
import authService from "@/src/service/authService";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const { execute, data, loading, error } = useFetch(authService.login);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  console.log("data", data);
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    const response = await execute(formData);
    if (response) {
      console.log("Registration successful", response);
      router.push("/dashboard");
    }
  };
  return (
    <>
      <p className="auth-overline">Your documents, in focus</p>
      <h1 className="auth-title">Welcome back</h1>
      <p className="auth-description">
        Sign in to pick up where your work left off.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field" htmlFor="email">
          Email address
          <input
            className="auth-input"
            id="email"
            value={formData.email}
            name="email"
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
            value={formData.password}
            type="password"
            onChange={handleChange}
            autoComplete="current-password"
            placeholder="Enter your password"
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
        <button className="auth-submit" type="submit">
          {loading && (
            <span
              className=" mr-5 h-5 w-5 animate-spin rounded-full
                 border-2 border-white/30 border-t-transparent"
            />
          )}

          {loading ? "Login..." : "Login"}
        </button>
      </form>

      <p className="auth-switch">
        New to Docmind? <Link href="/register">Create an account</Link>
      </p>
    </>
  );
}
