"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Lock, Mail, Phone, User } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function AuthFormClient({
  mode,
  supabaseReady,
  localAdminReady = false,
}: {
  mode: "login" | "register";
  supabaseReady: boolean;
  localAdminReady?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect") || "";
  const reason = searchParams.get("reason") || "";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (!supabaseReady && mode === "login" && localAdminReady) {
      setLoading(true);
      try {
        const res = await fetch("/api/auth/local-admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = (await res.json()) as { error?: string; redirect?: string };
        if (!res.ok) {
          setErrorMsg(data.error || "Invalid email or password.");
          setLoading(false);
          return;
        }
        router.push(redirectParam.startsWith("/admin") ? redirectParam : data.redirect || "/admin");
        router.refresh();
        return;
      } catch {
        setErrorMsg("Unexpected authentication error. Please try again.");
        setLoading(false);
        return;
      }
    }

    if (!supabaseReady) {
      setErrorMsg(
        "Supabase authentication is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg("Unable to initialize authentication client.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
          },
        });
        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }
        if (data.session) {
          router.push(redirectParam || "/account");
          router.refresh();
          return;
        }
        setInfoMsg(
          "Account created! Check your email inbox to confirm your address before signing in."
        );
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setErrorMsg(error?.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      // Check role to route admins cleanly if no explicit redirect was given
      const { data: profile } = await supabase
        .from("customers")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      const target =
        redirectParam || (profile?.role === "admin" ? "/admin" : "/account");
      router.push(target);
      router.refresh();
    } catch {
      setErrorMsg("Unexpected authentication error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          {mode === "login" ? "Welcome Back" : "Join ShopVanta"}
        </span>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-neutral-950">
          {mode === "login" ? "Sign In to Your Account" : "Create Customer Account"}
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          {mode === "login"
            ? "Access your orders, saved shipping address, or Admin Dashboard."
            : "Shop faster, track orders in real time, and leave verified product reviews."}
        </p>
      </div>

      {reason === "admin_setup_required" && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-3.5 text-xs text-orange-800">
          Admin Dashboard access requires a configured Supabase project and an authenticated user with <code className="font-mono">role = &apos;admin&apos;</code>.
        </div>
      )}

      {!supabaseReady && !(mode === "login" && localAdminReady) && (
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs text-neutral-700 space-y-1">
          <p>
            <strong>Setup Notice:</strong> Configure Supabase environment variables in{" "}
            <code className="font-mono">.env.local</code> to activate live sign-in, customer registration, and the PostgreSQL Admin Dashboard.
          </p>
          {redirectParam.startsWith("/admin") && (
            <p className="text-neutral-600">
              After adding Supabase keys, run <code className="font-mono">supabase/schema.sql</code> and promote your user to{" "}
              <code className="font-mono">role = &apos;admin&apos;</code> in <code className="font-mono">public.customers</code>.
            </p>
          )}
        </div>
      )}

      {!supabaseReady && mode === "login" && localAdminReady && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-3.5 text-xs text-orange-800">
          <strong>Local Admin Access:</strong> Sign in with your configured administrator email and password to open the Admin Dashboard.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            {infoMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading
            ? "Please wait..."
            : mode === "login"
              ? "Sign In"
              : "Create Account"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="border-t border-neutral-100 pt-4 text-center text-xs text-neutral-600">
        {mode === "login" ? (
          <>
            New to ShopVanta?{" "}
            <Link href="/register" className="font-bold text-orange-600 hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-orange-600 hover:underline">
              Sign in here
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
