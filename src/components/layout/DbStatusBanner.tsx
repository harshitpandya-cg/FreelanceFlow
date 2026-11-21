"use client";

import * as React from "react";
import { AlertCircle, Database, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "../ui/button";
import { invalidateCache } from "@/lib/cache";

interface DbStatusBannerProps {
  error?: string | null;
  onRefresh?: () => void;
}

export function DbStatusBanner({ error, onRefresh }: DbStatusBannerProps) {
  const [isSeeding, setIsSeeding] = React.useState(false);
  const [seedMessage, setSeedMessage] = React.useState<string | null>(null);

  if (!error) return null;

  const handleSeed = async () => {
    setIsSeeding(true);
    setSeedMessage(null);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        invalidateCache();
        setSeedMessage("Database successfully initialized with sample data!");
        if (onRefresh) onRefresh();
      } else {
        setSeedMessage(data.error || "Failed to initialize sample data.");
      }
    } catch (err: any) {
      setSeedMessage("Failed to seed database: " + err.message);
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
      <div className="flex items-start gap-3.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 mt-0.5">
          <AlertCircle className="h-[18px] w-[18px]" />
        </div>
        <div className="flex-1 text-sm text-amber-900">
          <p className="font-bold text-slate-900">Database Connection Notice</p>
          <p className="mt-1 text-slate-700 text-xs sm:text-sm leading-relaxed">{error}</p>
          <p className="mt-2 text-xs text-slate-600 font-medium">
            Make sure your MongoDB connection string in <code className="bg-amber-100/80 px-1.5 py-0.5 rounded font-mono text-amber-900 font-semibold">.env.local</code> is active. You can also populate sample records below:
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              variant="outline"
              onClick={handleSeed}
              disabled={isSeeding}
              className="bg-white border-amber-300 text-amber-950 hover:bg-amber-100/50 shadow-sm"
            >
              <Database className="mr-1.5 h-3.5 w-3.5 text-amber-700" />
              {isSeeding ? "Loading Data..." : "Load Sample Data"}
            </Button>
            {onRefresh && (
              <Button
                size="sm"
                variant="ghost"
                onClick={onRefresh}
                className="text-amber-900 hover:bg-amber-100/60"
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Retry Connection
              </Button>
            )}
          </div>

          {seedMessage && (
            <p className="mt-2.5 text-xs font-semibold text-amber-900 bg-amber-100/90 p-2.5 rounded-xl border border-amber-200/80">
              {seedMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
