"use client";

import { useState, useTransition } from "react";
import {
  deleteMessageAction,
  toggleMessageReadAction,
  type MessageAdminState,
} from "@/app/admin/(protected)/messages/actions";
import { buildWhatsAppUrl } from "@/lib/config";

export type ContactMessageRow = {
  id: string;
  sender_name: string;
  phone: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export function MessagesAdminList({
  messages,
}: {
  messages: ContactMessageRow[];
}) {
  const [feedback, setFeedback] = useState<MessageAdminState | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggleRead(msg: ContactMessageRow) {
    startTransition(async () => {
      const res = await toggleMessageReadAction(msg.id, !msg.is_read);
      setFeedback(res);
    });
  }

  function handleDelete(id: string) {
    if (!window.confirm("Supprimer ce message ?")) return;
    startTransition(async () => {
      const res = await deleteMessageAction(id);
      setFeedback(res);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2A2420]">
          Messages reçus ({messages.length})
        </h1>
        <p className="text-sm text-[#2A2420]/70">
          Messages envoyés depuis la page Contact.
        </p>
      </div>

      {feedback?.success && (
        <div className="rounded-xl border border-[#2F5D3A]/40 bg-[#2F5D3A]/10 px-4 py-3 text-sm font-medium text-[#2F5D3A]">
          {feedback.success}
        </div>
      )}
      {feedback?.error && (
        <div className="rounded-xl border border-[#B5523B] bg-[#B5523B]/10 px-4 py-3 text-sm font-medium text-[#8C3320]">
          {feedback.error}
        </div>
      )}

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-[#2A2420]/10 bg-white p-8 text-center text-sm text-[#2A2420]/70">
          Aucun message reçu pour le moment.
        </div>
      ) : (
        <div className="grid gap-4">
          {messages.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl border p-5 shadow-sm ${
                msg.is_read
                  ? "border-[#2A2420]/10 bg-white/70"
                  : "border-[#E8792B] bg-white"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#2A2420]">
                    {msg.sender_name}
                  </span>
                  <span className="ml-3 text-xs text-[#2A2420]/65">
                    {msg.phone}
                  </span>
                </div>
                <span className="text-xs text-[#2A2420]/60">
                  {new Intl.DateTimeFormat("fr-FR", {
                    timeZone: "Africa/Abidjan",
                    dateStyle: "medium",
                    timeStyle: "short",
                  }).format(new Date(msg.created_at))}
                </span>
              </div>

              <p className="mt-3 text-sm text-[#2A2420]">{msg.message}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={buildWhatsAppUrl(
                    msg.phone,
                    `Bonjour ${msg.sender_name}, suite à votre message au Maquis Moderne : `
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] inline-flex items-center rounded-lg bg-[#2F5D3A] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Répondre sur WhatsApp
                </a>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleRead(msg)}
                  className="min-h-[38px] rounded-lg border border-[#2A2420]/20 px-3.5 py-1.5 text-xs font-medium text-[#2A2420] cursor-pointer"
                >
                  {msg.is_read ? "Marquer non lu" : "Marquer lu"}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(msg.id)}
                  className="min-h-[38px] rounded-lg border border-[#B5523B]/40 px-3.5 py-1.5 text-xs font-medium text-[#8C3320] cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
