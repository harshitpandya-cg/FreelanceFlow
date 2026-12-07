"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar as CalendarIcon, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { formatDate } from "@/lib/utils";

interface CalendarItem {
  id: string;
  title: string;
  description?: string;
  start: string;
  source: "event" | "project" | "task";
  type: string;
  link?: string;
}

export default function CalendarPage() {
  const [items, setItems] = React.useState<CalendarItem[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [start, setStart] = React.useState("");
  const [type, setType] = React.useState<"meeting" | "milestone" | "reminder" | "other">("meeting");

  const fetchCalendar = React.useCallback(async () => {
    const res = await fetch("/api/calendar");
    const data = await res.json();
    if (data.success) setItems(data.data || []);
  }, []);

  React.useEffect(() => {
    fetchCalendar();
  }, [fetchCalendar]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, start, type }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Event added");
      setIsModalOpen(false);
      setTitle("");
      setStart("");
      fetchCalendar();
    } else {
      toast.error(data.error || "Failed to add event");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/calendar/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      toast.success("Event deleted");
      fetchCalendar();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">
            Project deadlines, task due dates, and custom meetings in one schedule.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2 self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          <span>New Event</span>
        </Button>
      </div>

      <Card className="border-slate-200/80 rounded-2xl overflow-hidden">
        {items.length === 0 ? (
          <CardContent className="py-12 text-center text-slate-500">
            <CalendarIcon className="mx-auto h-10 w-10 text-slate-300 mb-2" />
            <p className="text-sm">No upcoming deadlines or events.</p>
          </CardContent>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 hover:bg-slate-50/60">
                <div>
                  {item.link ? (
                    <Link href={item.link} className="font-semibold text-indigo-600 hover:underline">
                      {item.title}
                    </Link>
                  ) : (
                    <p className="font-semibold text-slate-900">{item.title}</p>
                  )}
                  <p className="text-xs text-slate-500">
                    {formatDate(item.start)} &bull; {item.type} {item.description ? `• ${item.description}` : ""}
                  </p>
                </div>
                {item.source === "event" && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Calendar Event" maxWidth="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Title *</label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Client Kickoff Call" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Date *</label>
            <Input type="date" required value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Type</label>
            <Select value={type} onChange={(e) => setType(e.target.value as any)}>
              <option value="meeting">Meeting</option>
              <option value="milestone">Milestone</option>
              <option value="reminder">Reminder</option>
              <option value="other">Other</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Event</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
