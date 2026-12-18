import React, { useEffect, useState } from "react";
import { HelpCircle, Send } from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { SupportTicketItem } from "../../types";

export const HelpSupportPage: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Courses & Exams");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    apiRequest<SupportTicketItem[]>("/api/support/tickets")
      .then(setTickets)
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/api/support/tickets", {
        method: "POST",
        body: JSON.stringify({ subject, category, message }),
      });
      setSubject("");
      setMessage("");
      load();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Help & Support</h1>
        <p className="text-sm text-slate-400">
          Need clarity on an exam, certificate, or internship? Reach our academic support team.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-teal-400" /> Open a Support Ticket
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief subject"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
          >
            <option>Courses & Exams</option>
            <option>Certificates</option>
            <option>Internships</option>
            <option>Account & Technical</option>
          </select>
        </div>
        <textarea
          required
          rows={3}
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe how we can help..."
          className="w-full p-3.5 rounded-xl bg-slate-900/40 border border-slate-700/60 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-teal-500"
        >
          <Send className="w-4 h-4" /> {submitting ? "Sending..." : "Submit Ticket"}
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold">Your Tickets</h2>
        {tickets.map((t) => (
          <div key={t.id} className="glass-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display font-semibold">{t.subject}</h3>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-300 capitalize">
                {t.status}
              </span>
            </div>
            <p className="text-sm text-slate-400">{t.message}</p>
            {t.admin_reply && (
              <p className="text-xs p-3 rounded-xl bg-violet-500/10 border border-violet-400/25 text-slate-200">
                <strong>ASTRALENS Support:</strong> {t.admin_reply}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
