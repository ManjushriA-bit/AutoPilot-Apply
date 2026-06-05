"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Target,
  PenTool,
  BarChart3,
  GitBranch,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
  Send,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalApplications: 0,
    applied: 0,
    interviews: 0,
    rejected: 0,
    pending: 0,
  });
  const [recentActivity, setRecentActivity] = useState<
    { company: string; role: string; status: string; applied_at: string }[]
  >([]);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      const { data: apps } = await supabase
        .from("applications")
        .select("*")
        .eq("user_id", user.id)
        .order("applied_at", { ascending: false });
      if (apps && apps.length > 0) {
        const applied = apps.filter((a) => a.status === "applied").length;
        const interviews = apps.filter((a) => a.status === "interview").length;
        const rejected = apps.filter((a) => a.status === "rejected").length;
        const pending = apps.filter((a) => a.status === "pending").length;
        setStats({
          totalApplications: apps.length,
          applied,
          interviews,
          rejected,
          pending,
        });
        setRecentActivity(apps.slice(0, 5));
      }
    }
    loadData();
  }, [user]);

  const statCards = [
    {
      label: "Total Applications",
      value: stats.totalApplications,
      icon: Send,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Applied",
      value: stats.applied,
      icon: CheckCircle2,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      label: "Interviews",
      value: stats.interviews,
      icon: Clock,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: TrendingUp,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.user_metadata?.name || "User"}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here&apos;s your career progress overview.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((s, i) => (
          <Card
            key={s.label}
            className="glass-card animate-fade-in opacity-0"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {s.label}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                href: "/dashboard/resume",
                icon: FileText,
                label: "Upload & Analyze Resume",
                desc: "Get AI-powered insights",
              },
              {
                href: "/dashboard/jobs",
                icon: Target,
                label: "Find Job Matches",
                desc: "AI-recommended opportunities",
              },
              {
                href: "/dashboard/cover-letters",
                icon: PenTool,
                label: "Generate Cover Letter",
                desc: "Personalized for each role",
              },
              {
                href: "/dashboard/skill-gap",
                icon: GitBranch,
                label: "Analyze Skill Gaps",
                desc: "Build your learning roadmap",
              },
            ].map((item) => (
              <Link key={item.href} href={item.href}>
                <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:gradient-bg transition-all">
                    <item.icon className="w-5 h-5 text-primary group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{item.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.desc}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.status === "interview"
                          ? "bg-amber-500"
                          : activity.status === "rejected"
                          ? "bg-red-500"
                          : "bg-green-500"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {activity.company} - {activity.role}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(activity.applied_at).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-xs capitalize"
                    >
                      {activity.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No applications yet.</p>
                <p className="text-xs mt-1">
                  Start by finding job matches!
                </p>
                <Link href="/dashboard/jobs">
                  <Button
                    size="sm"
                    className="mt-4 gradient-bg text-white border-0 hover:opacity-90"
                  >
                    Find Jobs
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
