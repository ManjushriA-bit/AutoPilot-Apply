"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { matchJobs, type JobMatch } from "@/lib/mock-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sparkles,
  Target,
  Loader2,
  MapPin,
  ArrowUpRight,
  CheckCircle2,
  SkipForward,
  Send,
  Lightbulb,
} from "lucide-react";
import { toast } from "sonner";

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobMatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const loadJobs = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("job_matches")
      .select("*")
      .eq("user_id", user.id)
      .order("score", { ascending: false });
    if (data && data.length > 0) {
      setJobs(data as JobMatch[]);
      setHasSearched(true);
    }
  }, [user]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleMatch = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 2000));
    const matches = matchJobs();

    if (user) {
      await supabase.from("job_matches").delete().eq("user_id", user.id);
      const { error } = await supabase.from("job_matches").insert(
        matches.map((m) => ({
          company: m.company,
          role: m.role,
          score: m.score,
          reason: m.reason,
          status: m.status,
          location: m.location,
        }))
      );
      if (error) {
        toast.error("Failed to save matches");
      } else {
        setJobs(matches);
        setHasSearched(true);
        toast.success(`Found ${matches.length} job matches!`);
      }
    }
    setLoading(false);
  };

  const handleStatusChange = async (jobId: string | undefined, newStatus: string) => {
    if (!jobId || !user) return;
    if (!user) return;
    const { error } = await supabase
      .from("job_matches")
      .update({ status: newStatus })
      .eq("id", jobId)
      .eq("user_id", user.id);
    if (error) {
      toast.error("Failed to update status");
    } else {
      setJobs(jobs.map((j) => (j.id === jobId ? { ...j, status: newStatus as JobMatch["status"] } : j)));
      if (newStatus === "applied") {
        const job = jobs.find((j) => j.id === jobId);
        if (job) {
          await supabase.from("applications").insert({
            user_id: user.id,
            company: job.company,
            role: job.role,
            status: "applied",
          });
        }
      }
      toast.success("Status updated!");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "recommended":
        return (
          <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
            <Lightbulb className="w-3 h-3 mr-1" />
            Recommended
          </Badge>
        );
      case "applied":
        return (
          <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20 border-0">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Applied
          </Badge>
        );
      case "skipped":
        return (
          <Badge className="bg-muted text-muted-foreground hover:bg-muted/80 border-0">
            <SkipForward className="w-3 h-3 mr-1" />
            Skipped
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Job Matches</h1>
          <p className="text-muted-foreground mt-1">
            AI-recommended jobs based on your skills and experience.
          </p>
        </div>
        <Button
          className="gradient-bg text-white border-0 hover:opacity-90"
          onClick={handleMatch}
          disabled={loading}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Sparkles className="w-4 h-4 mr-2" />
          )}
          {loading ? "Matching..." : "Find Matches"}
        </Button>
      </div>

      {!hasSearched && !loading && (
        <Card className="glass-card">
          <CardContent className="py-16 text-center">
            <Target className="w-16 h-16 mx-auto mb-4 text-primary/30" />
            <h3 className="text-lg font-semibold mb-2">
              No job matches yet
            </h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              Click &quot;Find Matches&quot; to let AI analyze your skills and
              discover the best opportunities for you.
            </p>
            <Button
              className="gradient-bg text-white border-0 hover:opacity-90"
              onClick={handleMatch}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Find My Matches
            </Button>
          </CardContent>
        </Card>
      )}

      {loading && (
        <Card className="glass-card">
          <CardContent className="py-16 text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
            <h3 className="text-lg font-semibold mb-2">
              AI is matching jobs...
            </h3>
            <p className="text-muted-foreground text-sm">
              Analyzing your skills against thousands of opportunities
            </p>
          </CardContent>
        </Card>
      )}

      {hasSearched && !loading && (
        <div className="space-y-6">
          {/* Job Table */}
          <Card className="glass-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Match Score</TableHead>
                  <TableHead className="hidden md:table-cell">Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobs.map((job) => (
                  <TableRow key={job.id || job.company}>
                    <TableCell className="font-medium">
                      {job.company}
                    </TableCell>
                    <TableCell>{job.role}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full gradient-bg rounded-full"
                            style={{ width: `${job.score}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{job.score}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {job.location}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(job.status)}</TableCell>
                    <TableCell className="text-right">
                      {job.status === "recommended" && (
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-green-500 hover:text-green-600 hover:bg-green-500/10"
                            onClick={() => handleStatusChange(job.id, "applied")}
                          >
                            <Send className="w-3 h-3 mr-1" />
                            Apply
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 text-muted-foreground hover:bg-muted"
                            onClick={() => handleStatusChange(job.id, "skipped")}
                          >
                            <SkipForward className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* AI Reasoning */}
          <div className="grid md:grid-cols-2 gap-4">
            {jobs
              .filter((j) => j.status !== "skipped")
              .slice(0, 4)
              .map((job) => (
                <Card
                  key={job.company + "-reason"}
                  className="glass-card"
                >
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">
                          {job.company}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {job.role}
                        </div>
                      </div>
                      <Badge className="ml-auto gradient-bg text-white border-0 text-xs">
                        {job.score}%
                      </Badge>
                    </div>
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/50 border border-border/20">
                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {job.reason}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
