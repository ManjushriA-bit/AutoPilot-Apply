"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { analyzeSkillGap, type SkillGap } from "@/lib/mock-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GitBranch,
  Sparkles,
  Loader2,
  Target,
  BookOpen,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export default function SkillGapPage() {
  const { user } = useAuth();
  const [targetRole, setTargetRole] = useState("");
  const [analysis, setAnalysis] = useState<SkillGap | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saved, setSaved] = useState<
    { id: string; target_role: string; missing_skills: string[]; current_level: number; target_level: number; roadmap: { step: number; title: string; description: string }[] }[]
  >([]);

  const loadSaved = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("skill_gaps")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (data) {
      setSaved(
        data.map((d) => ({
          ...d,
          missing_skills: d.missing_skills as string[],
          roadmap: (d.roadmap as { step: number; title: string; description: string }[]) || [],
        }))
      );
      if (data.length > 0 && !targetRole) {
        setTargetRole(data[0].target_role);
        setAnalysis({
          targetRole: data[0].target_role,
          missingSkills: data[0].missing_skills as string[],
          currentLevel: data[0].current_level,
          targetLevel: data[0].target_level,
          roadmap: (data[0].roadmap as { step: number; title: string; description: string }[]) || [],
        });
      }
    }
  }, [user, targetRole]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleAnalyze = async () => {
    if (!targetRole) {
      toast.error("Please select a target role");
      return;
    }
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 2000));
    const result = analyzeSkillGap(targetRole);
    setAnalysis(result);

    if (user) {
      await supabase
        .from("skill_gaps")
        .delete()
        .eq("user_id", user.id)
        .eq("target_role", targetRole);
      await supabase.from("skill_gaps").insert({
        user_id: user.id,
        target_role: result.targetRole,
        missing_skills: result.missingSkills,
        current_level: result.currentLevel,
        target_level: result.targetLevel,
        roadmap: result.roadmap,
      });
      loadSaved();
    }

    toast.success("Skill gap analysis complete!");
    setAnalyzing(false);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Skill Gap Analysis</h1>
        <p className="text-muted-foreground mt-1">
          Identify missing skills and get a personalized learning roadmap.
        </p>
      </div>

      {/* Role Selection */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Select Target Role
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-sm">
            <Select value={targetRole} onValueChange={setTargetRole}>
              <SelectTrigger className="bg-background/50">
                <SelectValue placeholder="Choose a target role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Backend Developer">
                  Backend Developer
                </SelectItem>
                <SelectItem value="Full Stack Developer">
                  Full Stack Developer
                </SelectItem>
                <SelectItem value="Data Engineer">
                  Data Engineer
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            className="gradient-bg text-white border-0 hover:opacity-90"
            onClick={handleAnalyze}
            disabled={analyzing || !targetRole}
          >
            {analyzing ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            {analyzing ? "Analyzing..." : "Analyze Skill Gap"}
          </Button>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <div className="space-y-6 animate-fade-in">
          {/* Target Role & Progress */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="glass-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Target Role
                    </div>
                    <div className="text-xl font-bold">
                      {analysis.targetRole}
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Skill Readiness</span>
                    <span className="font-medium">
                      {analysis.currentLevel}% &rarr; {analysis.targetLevel}%
                    </span>
                  </div>
                  <Progress value={analysis.currentLevel} className="h-3" />
                  <p className="text-xs text-muted-foreground">
                    You need to improve by{" "}
                    {analysis.targetLevel - analysis.currentLevel}% to reach your
                    target
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-amber-500" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">
                      Missing Skills
                    </div>
                    <div className="text-xl font-bold">
                      {analysis.missingSkills.length} skills
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingSkills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="outline"
                      className="border-amber-500/30 text-amber-600"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Improvement Meter */}
          <Card className="glass-card">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                Improvement Meter
              </h3>
              <div className="flex items-center gap-4 mb-2">
                <span className="text-sm text-muted-foreground w-16">
                  Current
                </span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full gradient-bg rounded-full transition-all duration-1000"
                    style={{ width: `${analysis.currentLevel}%` }}
                  />
                </div>
                <span className="text-sm font-medium w-10">
                  {analysis.currentLevel}%
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground w-16">
                  Target
                </span>
                <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full"
                    style={{ width: `${analysis.targetLevel}%` }}
                  />
                </div>
                <span className="text-sm font-medium w-10">
                  {analysis.targetLevel}%
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Learning Roadmap */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Learning Roadmap
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.roadmap.map((step, i) => (
                  <div key={step.step} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {step.step}
                      </div>
                      {i < analysis.roadmap.length - 1 && (
                        <div className="w-px h-full bg-border my-2" />
                      )}
                    </div>
                    <Card className="flex-1 bg-accent/50 border-border/30 mb-2">
                      <CardContent className="p-4">
                        <div className="font-medium text-sm mb-1">
                          {step.title}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {step.description}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {!analysis && !analyzing && saved.length === 0 && (
        <Card className="glass-card">
          <CardContent className="py-16 text-center">
            <GitBranch className="w-16 h-16 mx-auto mb-4 text-primary/30" />
            <h3 className="text-lg font-semibold mb-2">
              No skill gap analysis yet
            </h3>
            <p className="text-muted-foreground text-sm">
              Select a target role and click analyze to get started.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
