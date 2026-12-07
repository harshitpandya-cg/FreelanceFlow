"use client";

import * as React from "react";
import { Receipt, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ProjectType } from "@/types";

interface ExpenseRecord {
  _id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  project?: ProjectType | string | null;
  receiptUrl?: string;
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = React.useState<ExpenseRecord[]>([]);
  const [projects, setProjects] = React.useState<ProjectType[]>([]);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const [title, setTitle] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [category, setCategory] = React.useState("Software");
  const [projectId, setProjectId] = React.useState("");
  const [receiptUrl, setReceiptUrl] = React.useState("");

  const fetchAll = React.useCallback(async () => {
    const [eRes, pRes] = await Promise.all([fetch("/api/expenses"), fetch("/api/projects")]);
    const [eData, pData] = await Promise.all([eRes.json(), pRes.json()]);
    if (eData.success) setExpenses(eData.data || []);
    if (pData.success) setProjects(pData.data || []);
  }, []);

  React.useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        amount: Number(amount),
        category,
        project: projectId || null,
        receiptUrl,
      }),
    });
    const data = await res.json();
    if (data.success) {
      toast.success("Expense recorded");
      setIsModalOpen(false);
      setTitle("");
      setAmount("");
      fetchAll();
    } else {
      toast.error(data.error || "Failed to save expense");
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      toast.success("Expense deleted");
      fetchAll();
    }
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Expenses</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track business expenses and project costs.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800">
            Total: {formatCurrency(totalExpenses)}
          </span>
          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </Button>
        </div>
      </div>

      <Card className="border-slate-200/80 rounded-2xl overflow-hidden">
        {expenses.length === 0 ? (
          <CardContent className="py-12 text-center text-slate-500">
            <Receipt className="mx-auto h-10 w-10 text-slate-300 mb-2" />
            <p className="text-sm">No expenses recorded yet.</p>
          </CardContent>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((exp) => (
                  <tr key={exp._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-semibold text-slate-900">{exp.title}</td>
                    <td className="px-4 py-3 text-slate-600">{exp.category}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(exp.date)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-rose-600">
                      {formatCurrency(exp.amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(exp._id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Expense" maxWidth="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Title *</label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Figma Pro" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Amount ($) *</label>
              <Input type="number" step="0.01" min="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Category</label>
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Software">Software</option>
                <option value="Hardware">Hardware</option>
                <option value="Marketing">Marketing</option>
                <option value="Travel">Travel</option>
                <option value="Other">Other</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Project (Optional)</label>
            <Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Receipt URL (Optional)</label>
            <Input value={receiptUrl} onChange={(e) => setReceiptUrl(e.target.value)} placeholder="https://..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Expense</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
