"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart3,
  Plus,
  Send,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";

interface Application {
  id: string;
  company: string;
  role: string;
  status: string;
  applied_at: string;
}

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newCompany, setNewCompany] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newStatus, setNewStatus] = useState("applied");

  const loadApps = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("applications")
      .select("*")
      .eq("user_id", user.id)
      .order("applied_at", { ascending: false });
    if (data) setApplications(data as Application[]);
  }, [user]);

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const handleAdd = async () => {
    if (!newCompany.trim() || !newRole.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    const { error } = await supabase.from("applications").insert({
      user_id: user.id,
      company: newCompany,
      role: newRole,
      status: newStatus,
      applied_at: new Date().toISOString(),
    });
    if (error) {
      toast.error("Failed to add application");
    } else {
      toast.success("Application added!");
      loadApps();
      setNewCompany("");
      setNewRole("");
      setNewStatus("applied");
      setShowForm(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const { error } = await supabase
      .from("applications")
      .update({ status })
      .eq("id", id)
      .eq("user_id", user.id);
    if (!error) {
      toast.success("Status updated!");
      loadApps();
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "applied":
        return <Send className="w-4 h-4 text-green-500" />;
      case "interview":
        return <Clock className="w-4 h-4 text-amber-500" />;
      case "rejected":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "pending":
        return <TrendingUp className="w-4 h-4 text-blue-500" />;
      default:
        return <CheckCircle2 className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "applied":
        return "bg-green-500/10 text-green-500 hover:bg-green-500/20 border-0";
      case "interview":
        return "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border-0";
      case "rejected":
        return "bg-red-500/10 text-red-500 hover:bg-red-500/20 border-0";
      case "pending":
        return "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-0";
      default:
        return "";
    }
  };

  const stats = {
    total: applications.length,
    applied: applications.filter((a) => a.status === "applied").length,
    interview: applications.filter((a) => a.status === "interview").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
    pending: applications.filter((a) => a.status === "pending").length,
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Applications</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your job applications.
          </p>
        </div>
        <Button
          className="gradient-bg text-white border-0 hover:opacity-90"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Application
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total", value: stats.total, icon: BarChart3, color: "text-primary", bg: "bg-primary/10" },
          { label: "Applied", value: stats.applied, icon: Send, color: "text-green-500", bg: "bg-green-500/10" },
          { label: "Interview", value: stats.interview, icon: Clock, color: "text-amber-500", bg: "bg-amber-500/10" },
          { label: "Rejected", value: stats.rejected, icon: XCircle, color: "text-red-500", bg: "bg-red-500/10" },
          { label: "Pending", value: stats.pending, icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-500/10" },
        ].map((s) => (
          <Card key={s.label} className="glass-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Form */}
      {showForm && (
        <Card className="glass-card animate-fade-in">
          <CardHeader>
            <CardTitle className="text-lg">Add Application</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Company</Label>
                <Input
                  placeholder="e.g. Razorpay"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Input
                  placeholder="e.g. Backend Intern"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="bg-background/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="interview">Interview</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                className="gradient-bg text-white border-0 hover:opacity-90"
                onClick={handleAdd}
              >
                Add
              </Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      {applications.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Application Timeline</h2>
          <div className="relative">
            <div className="absolute left-6 top-6 bottom-6 w-px bg-border" />
            <div className="space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="flex items-start gap-4 relative">
                  <div className="w-12 h-12 rounded-xl glass-card flex items-center justify-center z-10 shrink-0">
                    {getStatusIcon(app.status)}
                  </div>
                  <Card className="glass-card flex-1">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium">
                          {app.company} - {app.role}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(app.applied_at).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </div>
                      </div>
                      <Select
                        value={app.status}
                        onValueChange={(v) => handleStatusChange(app.id, v)}
                      >
                        <SelectTrigger className="w-32">
                          <Badge className={getStatusColor(app.status)}>
                            {app.status}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="applied">Applied</SelectItem>
                          <SelectItem value="interview">Interview</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <Card className="glass-card">
          <CardContent className="py-16 text-center">
            <BarChart3 className="w-16 h-16 mx-auto mb-4 text-primary/30" />
            <h3 className="text-lg font-semibold mb-2">
              No applications tracked
            </h3>
            <p className="text-muted-foreground text-sm">
              Add your first application or apply from Job Matches.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
