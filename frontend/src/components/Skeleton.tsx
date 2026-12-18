import React from "react";

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = "h-24 w-full" }) => (
  <div
    className={`animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 border border-slate-300/40 dark:border-slate-700/40 ${className}`}
  />
);

export const PortalSkeleton: React.FC = () => (
  <div className="space-y-6">
    <SkeletonBlock className="h-24 w-full" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <SkeletonBlock className="h-28" />
      <SkeletonBlock className="h-28" />
      <SkeletonBlock className="h-28" />
      <SkeletonBlock className="h-28" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <SkeletonBlock className="h-72 lg:col-span-2" />
      <SkeletonBlock className="h-72" />
    </div>
  </div>
);
