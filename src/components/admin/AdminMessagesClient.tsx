"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import type { ContactMessage, ContactMessageStatus } from "@/types/database";

const STATUSES: ContactMessageStatus[] = ["new", "read", "replied", "archived"];

export function AdminMessagesClient({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);

  async function updateStatus(id: string, status: ContactMessageStatus) {
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
    }
  }

  async function deleteMessage(id: string) {
    if (!window.confirm("Delete this contact inquiry?")) return;
    const res = await fetch(`/api/admin/messages/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
          Customer Inbox
        </span>
        <h1 className="font-display text-2xl font-extrabold text-neutral-950">
          Contact Messages ({messages.length})
        </h1>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-12 text-center text-sm text-neutral-500">
          No contact form inquiries received yet.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-neutral-950">
                    {msg.subject}
                  </h2>
                  <p className="text-xs text-neutral-600">
                    From <strong>{msg.full_name}</strong> ({msg.email} · {msg.phone})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={msg.status}
                    onChange={(e) =>
                      updateStatus(
                        msg.id,
                        e.target.value as ContactMessageStatus
                      )
                    }
                    className="rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-semibold capitalize"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteMessage(msg.id)}
                    className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-neutral-700 leading-relaxed">
                {msg.message}
              </p>
              <p className="text-[11px] text-neutral-400">
                Received {new Date(msg.created_at).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
