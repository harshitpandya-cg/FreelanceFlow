"use client";

import * as React from "react";
import { Play, Pause, Square, Clock, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ProjectType } from "@/types";

interface TimeEntryRecord {
  _id: string;
  description: string;
  project?: ProjectType | string | null;
  startedAt?: string | null;
  accumulatedSeconds: number;
  isRunning: boolean;
  billable: boolean;
  hourlyRate: number;
  entryDate: string;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TimeTrackingPage() {
  const [entries, setEntries] = React.useState<TimeEntryRecord[]>([]);
  const [projects, setProjects] = React.useState<ProjectType[]>([]);
  const [description, setDescription] = React.useState("");
  const [projectId, setProjectId] = React.useState("");
  const [hourlyRate, setHourlyRate] = React.useState("75");
  const [now, setNow] = React.useState(Date.now());

  const fetchAll = React.useCallback(async () => {
    const [tRes, pRes] = await Promise.all([fetch("/api/time-entries"), fetch("/api/projects")]);
    const [tData, pData] = await Promise.all([tRes.json(), pRes.json()]);
    if (tData.success) setEntries(tData.data || []);
    if (pData.success) setProjects(pData.data || []);
  }, []);

  React.useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  React.useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const getElapsedSeconds = (entry: TimeEntryRecord) => {
    if (!entry.isRunning || !entry.startedAt) return entry.accumulatedSeconds;
    const diff = Math.max(0, Math.floor((now - new Date(entry.startedAt).getTime()) / 1000));
    return entry.accumulatedSeconds + diff;
  };

  const handleStartTimer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      toast.error("Please enter what you are working on");
      return;
    }
    const res = await fetch("/api/time-entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        description: description.trim(),
        project: projectId || null,
        hourlyRate: Number(hourlyRate) || 0,
        billable: true,
        mode: "timer",
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Timer started");
      setDescription("");
      fetchAll();
    } else {
      toast.error(data.error || "Could not start timer");
    }
  };

  const handleAction = async (id: string, action: "pause" | "resume" | "stop") => {
    const res = await fetch(`/api/time-entries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (data.success) {
      fetchAll();
    } else {
      toast.error(data.error || "Action failed");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/time-entries/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      toast.success("Entry deleted");
      fetchAll();
    }
  };

  const totalBillable = entries.reduce((sum, e) => {
    if (!e.billable) return sum;
    const hrs = getElapsedSeconds(e) / 3600;
    return sum + hrs * (e.hourlyRate || 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Time Tracking</h1>
          <p className="text-sm text-slate-500 mt-1">
            Server-synced timer and billable hours timesheet.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2 text-sm font-semibold text-emerald-800">
          Billable Total: {formatCurrency(totalBillable)}
        </div>
      </div>

      <Card className="border-slate-200/80 rounded-2xl">
        <CardContent className="p-4">
          <form onSubmit={handleStartTimer} className="flex flex-col md:flex-row gap-3">
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you working on?"
              className="flex-1"
            />
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="md:w-48">
              <option value="">No Project</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </Select>
            <Input
              type="number"
              min="0"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              placeholder="$/hr"
              className="md:w-28"
            />
            <Button type="submit" className="gap-2">
              <Play className="h-4 w-4" />
              <span>Start Timer</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-slate-200/80 rounded-2xl overflow-hidden">
        {entries.length === 0 ? (
          <CardContent className="py-12 text-center text-slate-500">
            <Clock className="mx-auto h-10 w-10 text-slate-300 mb-2" />
            <p className="text-sm">No time entries yet. Start a timer above.</p>
          </CardContent>
        ) : (
          <div className="divide-y divide-slate-100">
            {entries.map((entry) => {
              const elapsed = getElapsedSeconds(entry);
              const projTitle =
                typeof entry.project === "object" && entry.project ? entry.project.title : "General";
              return (
                <div key={entry._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-slate-50/60">
                  <div>
                    <p className="font-semibold text-slate-900">{entry.description}</p>
                    <p className="text-xs text-slate-500">
                      {projTitle} &bull; {formatDate(entry.entryDate)} &bull; {formatCurrency(entry.hourlyRate)}/hr
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-mono text-sm font-bold ${entry.isRunning ? "text-indigo-600" : "text-slate-700"}`}>
                      {formatDuration(elapsed)}
                    </span>
                    {entry.isRunning ? (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handleAction(entry._id, "pause")}>
                          <Pause className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleAction(entry._id, "stop")}>
                          <Square className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => handleAction(entry._id, "resume")}>
                        <Play className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(entry._id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
