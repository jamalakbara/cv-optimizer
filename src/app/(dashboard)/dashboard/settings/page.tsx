"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { signout } from "@/lib/actions/auth";
import { User, Shield, Trash2, LogOut, Loader2, Crown } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function SettingsPage() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Server-side stats
  const [stats, setStats] = useState({
    freeAuditsUsed: 0,
    maxFreeAudits: 3,
    remainingAudits: 3,
    isPro: false,
  });

  // Fetch stats from server
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch("/api/user-stats");
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleDeleteData = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch("/api/delete-data", { method: "DELETE" });
      if (response.ok) {
        toast.success("All your data has been deleted");
        setDeleteDialogOpen(false);
        // Refresh stats
        const statsResponse = await fetch("/api/user-stats");
        if (statsResponse.ok) {
          const data = await statsResponse.json();
          setStats(data);
        }
      } else {
        toast.error("Failed to delete data");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account and preferences
        </p>
      </div>

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Account
          </CardTitle>
          <CardDescription>
            Your account information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Plan</p>
              <p className="text-sm text-muted-foreground">Your current subscription</p>
            </div>
            {stats.isPro ? (
              <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/50">
                <Crown className="w-3 h-3 mr-1" />Pro
              </Badge>
            ) : (
              <Badge>Free</Badge>
            )}
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Usage</p>
              <p className="text-sm text-muted-foreground">
                {stats.isPro ? "Unlimited audits with Pro" : `${stats.freeAuditsUsed} of ${stats.maxFreeAudits} free audits used`}
              </p>
            </div>
            <span className="text-2xl font-bold">
              {loading ? "-" : (stats.isPro ? "∞" : stats.remainingAudits)}
            </span>
          </div>
          {!stats.isPro && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Upgrade to Pro</p>
                  <p className="text-sm text-muted-foreground">Get unlimited audits</p>
                </div>
                <Button asChild size="sm">
                  <Link href="/dashboard/subscription">
                    <Crown className="w-4 h-4 mr-2" />Upgrade
                  </Link>
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Privacy & Data
          </CardTitle>
          <CardDescription>
            Control your personal data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Data Encryption</p>
              <p className="text-sm text-muted-foreground">Your data is encrypted at rest</p>
            </div>
            <Badge variant="outline" className="text-green-500 border-green-500">
              Enabled
            </Badge>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Delete All Data</p>
              <p className="text-sm text-muted-foreground">
                Permanently remove all your resumes and audits
              </p>
            </div>
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Wipe Data
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Are you absolutely sure?</DialogTitle>
                  <DialogDescription>
                    This action cannot be undone. This will permanently delete all your
                    resumes, audit reports, and reset your usage count.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={handleDeleteData} disabled={isDeleting}>
                    {isDeleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Yes, delete everything
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Sign Out */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Sign Out</p>
              <p className="text-sm text-muted-foreground">Sign out of your account</p>
            </div>
            <form action={signout}>
              <Button variant="outline" type="submit">
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
