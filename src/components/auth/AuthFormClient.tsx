"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Lock, Mail, Phone, User } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { mapAuthErrorMessage, registerSchema } from "@/lib/validators";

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

  const authUnavailable = !supabaseReady && !(mode === "login" && localAdminReady);
  const unavailableMessage =
    mode === "register"
      ? "Customer account creation is temporarily unavailable. You can still shop and place orders via guest checkout."
      : "Customer sign-in is temporarily unavailable. You can still browse and place orders via guest checkout.";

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
      setErrorMsg(unavailableMessage);
      return;
    }

    if (mode === "register") {
      const validation = registerSchema.safeParse({
        fullName,
        phone,
        email,
        password,
      });
      if (!validation.success) {
        const firstIssue = validation.error.issues[0];
        setErrorMsg(firstIssue?.message || "Please check your registration details.");
        return;
      }
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setErrorMsg(unavailableMessage);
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
          setErrorMsg(mapAuthErrorMessage(error.message, "register"));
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
        setErrorMsg(mapAuthErrorMessage(error?.message, "login"));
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
    <div className="mx-auto w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          {mode === "login" ? "Welcome Back" : "Join ShopVanta"}
        </span>
        <h1 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-neutral-950">
          {mode === "login" ? "Sign In to Your Account" : "Create Customer Account"}
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          {mode === "login"
            ? "Access your orders, saved shipping address, or Admin Dashboard."
            : "Shop faster, track orders in real time, and leave verified product reviews."}
        </p>
      </div>

      {reason === "admin_setup_required" && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-3.5 text-xs leading-relaxed text-orange-800">
          Administrator authentication is required to access the dashboard.
        </div>
      )}

      {authUnavailable && (
        <div
          role="status"
          className="rounded-2xl border border-orange-200 bg-orange-50/70 p-3.5 text-xs leading-relaxed text-neutral-700"
        >
          {unavailableMessage}
        </div>
      )}

      {!supabaseReady && mode === "login" && localAdminReady && (
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-3.5 text-xs leading-relaxed text-orange-800">
          <strong>Admin Access:</strong> Sign in with your administrator email and password to open the Admin Dashboard.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "register" && (
          <>
            <div>
              <label
                htmlFor="auth-full-name"
                className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="auth-full-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-phone"
                className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5"
              >
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="auth-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="auth-password"
              name="password"
              type="password"
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "Create a password (min. 6 characters)" : "Enter your password"}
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
          disabled={loading || authUnavailable}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 text-sm font-bold text-white hover:bg-orange-600 disabled:hover:bg-neutral-950 disabled:cursor-not-allowed disabled:opacity-60 transition-colors cursor-pointer"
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
