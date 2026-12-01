"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Unable to subscribe right now.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Welcome to ShopVanta Insider Updates!");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-neutral-950 px-6 py-12 sm:px-12 sm:py-16 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/5 blur-3xl" />

        <div className="relative mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-orange-400">
            <Mail className="h-3.5 w-3.5" />
            ShopVanta Insider Club
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Get Early Access to Drops &amp; Exclusive Offers
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-300">
            Join smart shoppers receiving curated product releases, seasonal savings, and buying guides.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Newsletter email address"
              className="h-12 w-full sm:w-80 rounded-full border border-neutral-700 bg-neutral-900 px-5 text-sm text-white placeholder:text-neutral-400 focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="h-12 shrink-0 rounded-full bg-orange-600 px-7 text-sm font-bold text-white hover:bg-orange-500 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {status === "loading" ? "Subscribing..." : "Subscribe Now"}
            </button>
          </form>

          {status === "success" && (
            <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              {message}
            </p>
          )}
          {status === "error" && (
            <p className="mt-4 text-sm font-medium text-orange-400">{message}</p>
          )}
        </div>
      </div>
    </section>
  );
}
