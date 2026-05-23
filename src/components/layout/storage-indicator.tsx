"use client";

import { useEffect, useState } from "react";
import { formatBytes } from "@/lib/utils";

export function StorageIndicator() {
  const [storage, setStorage] = useState<{
    totalUsed: number;
    freeStorage: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/storage")
      .then((res) => res.json())
      .then((data) => setStorage(data))
      .catch(console.error);
  }, []);

  if (!storage) {
    return (
      <div className="p-4 mt-auto">
        <div className="px-3 py-3 rounded-xl bg-sidebar-accent/50 border border-border/50">
          <div className="text-sm font-medium mb-1">Storage</div>
          <div className="w-full h-1.5 bg-border rounded-full overflow-hidden mb-2">
            <div className="bg-primary w-0 h-full rounded-full animate-pulse" />
          </div>
          <div className="text-xs text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  const usagePercent = (Math.min(storage.totalUsed, storage.freeStorage) / storage.freeStorage) * 100;

  return (
    <div className="p-4 mt-auto">
      <div className="px-3 py-3 rounded-xl bg-sidebar-accent/50 border border-border/50">
        <div className="text-sm font-medium mb-1">Storage</div>
        <div className="w-full h-1.5 bg-border rounded-full overflow-hidden mb-2">
          <div 
            className="bg-primary h-full rounded-full transition-all" 
            style={{ width: `${Math.min(usagePercent, 100)}%` }}
          />
        </div>
        <div className="text-xs text-muted-foreground">
          {formatBytes(storage.totalUsed)} of {formatBytes(storage.freeStorage)} used
        </div>
      </div>
    </div>
  );
}
