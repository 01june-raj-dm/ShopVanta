"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, LogOut, ShieldCheck } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { CustomerProfile } from "@/types/database";

export function AccountProfileClient({
  profile,
}: {
  profile: CustomerProfile;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [address, setAddress] = useState(profile.address || "");
  const [city, setCity] = useState(profile.city || "");
  const [state, setState] = useState(profile.state || "");
  const [pinCode, setPinCode] = useState(profile.pin_code || "");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          address,
          city,
          state,
          pin_code: pinCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to update profile.");
      } else {
        setSavedMsg("Profile details updated.");
        router.refresh();
      }
    } catch {
      setErrorMsg("Network error saving profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-neutral-950 p-6 sm:p-8 text-white">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
            {profile.role === "admin" ? "Administrator Account" : "Customer Account"}
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            Hello, {profile.full_name || profile.email}
          </h1>
          <p className="text-sm text-neutral-400">{profile.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {profile.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-orange-600 px-5 text-xs font-bold text-white hover:bg-orange-500 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-700 px-5 text-xs font-semibold text-white hover:border-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-neutral-200 bg-white p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-extrabold text-neutral-950">
          Saved Profile &amp; Shipping Address
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">
              Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">
              Street Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">
                State
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 mb-1">
                PIN Code
              </label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
          {savedMsg && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </span>
          )}
          {errorMsg && <span className="text-xs text-red-600">{errorMsg}</span>}
        </div>
      </form>
    </div>
  );
}
