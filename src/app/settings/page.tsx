"use client";

import * as React from "react";
import {
  Settings,
  Database,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Download,
  User,
  Shield,
  Sparkles,
  Server,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { invalidateCache } from "@/lib/cache";
import { useUserProfile } from "@/lib/userProfile";

export default function SettingsPage() {
  const { profile, updateProfile, mounted } = useUserProfile();
  const [profileName, setProfileName] = React.useState(profile.name);
  const [profileEmail, setProfileEmail] = React.useState(profile.email);
  const [profileTitle, setProfileTitle] = React.useState(profile.title);

  React.useEffect(() => {
    if (mounted) {
      setProfileName(profile.name);
      setProfileEmail(profile.email);
      setProfileTitle(profile.title);
    }
  }, [profile, mounted]);

  const [isSeeding, setIsSeeding] = React.useState(false);
  const [seedResult, setSeedResult] = React.useState<string | null>(null);
  const [unclaimedCount, setUnclaimedCount] = React.useState(0);
  const [isClaimDialogOpen, setIsClaimDialogOpen] = React.useState(false);
  const [isClaiming, setIsClaiming] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/workspace/claim")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data?.hasUnclaimed) {
          setUnclaimedCount(data.data.count || 0);
        }
      })
      .catch(() => {});
  }, []);

  const handleClaimWorkspaceData = async () => {
    setIsClaiming(true);
    try {
      const res = await fetch("/api/workspace/claim", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "Legacy workspace data claimed!");
        setUnclaimedCount(0);
        invalidateCache();
      } else {
        toast.error(data.error || "Failed to claim legacy data");
      }
    } catch {
      toast.error("Network error while claiming data");
    } finally {
      setIsClaiming(false);
      setIsClaimDialogOpen(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      toast.error("Full name cannot be empty.");
      return;
    }
    updateProfile({
      name: profileName.trim(),
      email: profileEmail.trim(),
      title: profileTitle.trim() || "Freelancer",
    });
    toast.success("Profile preferences saved and updated across workspace!");
  };

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setSeedResult(null);
    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        invalidateCache();
        toast.success(data.message || "Database seeded successfully!");
        setSeedResult(data.message);
      } else {
        toast.error(data.error || "Failed to seed database");
        setSeedResult(data.error);
      }
    } catch (err: any) {
      toast.error("Error seeding database: " + err.message);
    } finally {
      setIsSeeding(false);
    }
  };

  const handleExportData = async () => {
    try {
      const [clientsRes, projectsRes, paymentsRes] = await Promise.all([
        fetch("/api/clients"),
        fetch("/api/projects"),
        fetch("/api/payments"),
      ]);

      const [clients, projects, payments] = await Promise.all([
        clientsRes.json(),
        projectsRes.json(),
        paymentsRes.json(),
      ]);

      const backup = {
        exportedAt: new Date().toISOString(),
        clients: clients.data || [],
        projects: projects.data || [],
        payments: payments.data || [],
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `freelanceflow-backup-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success("Workspace data exported to JSON!");
    } catch {
      toast.error("Failed to export workspace data");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage your profile, sample data, and workspace exports.
        </p>
      </div>

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2 tracking-tight">
            <User className="h-[18px] w-[18px] text-indigo-600" />
            Profile Details
          </CardTitle>
          <p className="text-xs text-slate-500">
            Customize your name and professional title displayed across the app.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <Input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Alex Developer"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  placeholder="alex@freelanceflow.dev"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Professional Title
              </label>
              <Input
                value={profileTitle}
                onChange={(e) => setProfileTitle(e.target.value)}
                placeholder="Full-Stack Software Engineer & UI/UX Designer"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" size="sm">
                Save Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="shadow-sm border border-indigo-100 bg-indigo-50/20 rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2 tracking-tight">
            <Database className="h-[18px] w-[18px] text-indigo-600" />
            Sample Data & Exports
          </CardTitle>
          <p className="text-xs text-slate-500">
            Populate sample clients, projects, tasks, and payments, or export your workspace data.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-indigo-200/80 bg-white p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Load Sample Data
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Instantly generates sample clients, projects, tasks, deliverables, and payments.
              </p>
            </div>
            <Button
              onClick={handleSeedDatabase}
              disabled={isSeeding}
              className="shrink-0 shadow-sm"
              size="sm"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              {isSeeding ? "Loading Data..." : "Load Sample Data"}
            </Button>
          </div>

          {seedResult && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{seedResult}</span>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Export Workspace Data (JSON)
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Download a complete JSON backup of all your clients, projects, tasks, and payment history.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportData}
              className="shrink-0 shadow-sm"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Export JSON
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm border border-slate-200/80 rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2 tracking-tight">
            <Server className="h-[18px] w-[18px] text-slate-600" />
            System Information
          </CardTitle>
          <p className="text-xs text-slate-500">
            Platform and environment details.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
              <span className="text-slate-400 block font-semibold text-[11px] uppercase tracking-wider">
                Framework
              </span>
              <span className="font-bold text-slate-900 mt-1 block">
                Next.js 14 (App Router)
              </span>
            </div>
            <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
              <span className="text-slate-400 block font-semibold text-[11px] uppercase tracking-wider">
                Database Layer
              </span>
              <span className="font-bold text-slate-900 mt-1 block">
                MongoDB + Mongoose ODM
              </span>
            </div>
            <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
              <span className="text-slate-400 block font-semibold text-[11px] uppercase tracking-wider">
                Styling & UI
              </span>
              <span className="font-bold text-slate-900 mt-1 block">
                Tailwind CSS & Lucide Icons
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {unclaimedCount > 0 && (
        <Card className="border-amber-200 bg-amber-50/40 shadow-sm rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold text-amber-900 flex items-center gap-2">
              <Database className="h-4 w-4 text-amber-600" />
              Claim Existing Workspace Data
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-amber-800">
              There are <span className="font-bold">{unclaimedCount}</span> legacy records without an owner. You can claim them into your account once.
            </p>
            <Button
              variant="outline"
              onClick={() => setIsClaimDialogOpen(true)}
              className="border-amber-300 text-amber-900 hover:bg-amber-100 shrink-0"
            >
              Claim Existing Data
            </Button>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        isOpen={isClaimDialogOpen}
        onClose={() => setIsClaimDialogOpen(false)}
        onConfirm={handleClaimWorkspaceData}
        title="Claim Legacy Workspace Data"
        description={`This will assign ${unclaimedCount} unclaimed records to your account. This is a one-time action and cannot be undone.`}
        confirmText="Claim Data"
        isLoading={isClaiming}
      />
    </div>
  );
}
