import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { NotificationItem } from "../../types";
import { SkeletonBlock } from "../../components/Skeleton";

export const NotificationsPage: React.FC = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiRequest<NotificationItem[]>("/api/notifications")
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markOne = async (id: number) => {
    await apiRequest(`/api/notifications/${id}/read`, { method: "PATCH" });
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const markAll = async () => {
    await apiRequest("/api/notifications/read-all", { method: "POST" });
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Notifications</h1>
          <p className="text-sm text-slate-400">Updates across your courses, tests, and applications.</p>
        </div>
        <button
          type="button"
          onClick={markAll}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold glass-card hover:border-teal-400/50"
        >
          <CheckCheck className="w-4 h-4 text-teal-400" /> Mark all read
        </button>
      </div>

      {loading ? (
        <SkeletonBlock className="h-60" />
      ) : items.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-2">
          <Bell className="w-8 h-8 mx-auto text-violet-400" />
          <p className="text-sm text-slate-400">Your sky is quiet right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && markOne(n.id)}
              className={`glass-card rounded-2xl p-4 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
                !n.is_read ? "border-teal-400/40 bg-teal-500/5" : "opacity-80"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.is_read && <span className="w-2 h-2 rounded-full bg-teal-400" />}
                  <h2 className="font-display font-semibold text-sm">{n.title}</h2>
                </div>
                <p className="text-sm text-slate-400">{n.message}</p>
                <p className="text-[11px] text-slate-500">
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>
              <Link
                to={n.link}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-teal-400 hover:underline shrink-0"
              >
                Open
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
