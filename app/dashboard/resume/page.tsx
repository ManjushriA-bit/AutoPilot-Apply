"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { analyzeResume, type ResumeAnalysis } from "@/lib/mock-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Upload,
  FileText,
  Sparkles,
  Loader2,
  Briefcase,
  Code,
  Award,
  User,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

export default function ResumePage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState<
    {
      id: string;
      file_name: string;
      uploaded_at: string;
      status: string;
      analysis: ResumeAnalysis | null;
    }[]
  >([]);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState<string | null>(null);

  const loadResumes = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("resumes")
      .select("*")
      .eq("user_id", user.id)
      .order("uploaded_at", { ascending: false });
    if (data) {
      setResumes(
        data.map((r) => ({
          ...r,
          analysis: r.analysis as ResumeAnalysis | null,
        }))
      );
    }
  }, [user]);

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File must be under 5MB");
      return;
    }
    setUploading(true);
    const filePath = `${user.id}/${Date.now()}-${file.name}`;

    const { error: storageError } = await supabase.storage
      .from("resumes")
      .upload(filePath, file, { upsert: true });

    if (storageError) {
      toast.error("File upload failed. Please try again.");
      setUploading(false);
      return;
    }

    const { data, error } = await supabase.from("resumes").insert({
      user_id: user.id,
      file_name: file.name,
      file_url: filePath,
      status: "uploaded",
    }).select().single();

    if (error) {
      toast.error("Upload failed");
    } else if (data) {
      toast.success("Resume uploaded!");
      loadResumes();
    }

    setUploading(false);
    e.target.value = "";
  };

  const handleAnalyze = async (resumeId: string, resumeFileName: string, resumePath: string) => {
    try {
      setAnalyzing(resumeId);

      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumePath,
          fileName: resumeFileName,
          resumeText: `Resume file: ${resumeFileName}. Uploaded to path: ${resumePath}`,
        }),
      });

      const analysis = await response.json();

      if (!response.ok || analysis.error) {
        toast.error(analysis.error || "Analysis failed");
        return;
      }

      const { error } = await supabase
        .from("resumes")
        .update({
          analysis,
          status: "analyzed",
        })
        .eq("id", resumeId)
        .eq("user_id", user.id);

      if (error) {
        toast.error("Analysis failed");
      } else {
        toast.success("Resume analyzed!");
        loadResumes();
      }
    } catch (err) {
      console.error(err);
      toast.error("Analysis failed");
    } finally {
      setAnalyzing(null);
    }
  };
  const handleDelete = async (resumeId: string) => {
    const { error } = await supabase
      .from("resumes")
      .delete()
      .eq("id", resumeId)
      .eq("user_id", user.id);
    if (error) {
      toast.error("Delete failed");
    } else {
      toast.success("Resume deleted");
      loadResumes();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Resume Analysis</h1>
        <p className="text-muted-foreground mt-1">
          Upload your resume and let AI extract your skills and strengths.
        </p>
      </div>

      {/* Upload Zone */}
      <Card className="glass-card">
        <CardContent className="p-8">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl py-12 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group">
            <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <span className="font-semibold text-lg mb-1">
              {uploading ? "Uploading..." : "Upload Resume"}
            </span>
            <span className="text-sm text-muted-foreground">
              PDF or DOCX, max 5MB
            </span>
            <input
              type="file"
              accept=".pdf,.docx,.doc"
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </CardContent>
      </Card>

      {/* Resume Cards */}
      {resumes.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Your Resumes</h2>
          {resumes.map((resume) => (
            <Card key={resume.id} className="glass-card">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">{resume.file_name}</div>
                      <div className="text-xs text-muted-foreground">
                        Uploaded{" "}
                        {new Date(resume.uploaded_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        resume.status === "analyzed" ? "default" : "secondary"
                      }
                      className={
                        resume.status === "analyzed"
                          ? "gradient-bg text-white border-0"
                          : ""
                      }
                    >
                      {resume.status}
                    </Badge>
                    {resume.status !== "analyzed" && (
                      <Button
                        size="sm"
                        className="gradient-bg text-white border-0 hover:opacity-90"
                        onClick={() => handleAnalyze(resume.id, resume.file_name, resume.file_url)}
                        disabled={analyzing === resume.id}
                      >
                        {analyzing === resume.id ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-1" />
                        ) : (
                          <Sparkles className="w-4 h-4 mr-1" />
                        )}
                        Analyze
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(resume.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Analysis Results */}
                {resume.analysis && (
                  <div className="space-y-6 mt-6 animate-fade-in">
                    <Separator />

                    {/* Summary */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm mb-1">Summary</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {resume.analysis.summary}
                        </p>
                      </div>
                    </div>

                    {/* Experience Level */}
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-amber-500" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm mb-1">
                          Experience Level
                        </h4>
                        <Badge className="gradient-bg text-white border-0">
                          {resume.analysis.experienceLevel}
                        </Badge>
                      </div>
                    </div>

                    {/* Skills */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Code className="w-4 h-4 text-primary" />
                        <h4 className="font-semibold text-sm">Skills</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {resume.analysis.skills.map((skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="py-1 px-3"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Projects */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Briefcase className="w-4 h-4 text-primary" />
                        <h4 className="font-semibold text-sm">Projects</h4>
                      </div>
                      <div className="grid md:grid-cols-2 gap-3">
                        {resume.analysis.projects.map((project) => (
                          <Card
                            key={project.name}
                            className="bg-accent/50 border-border/30"
                          >
                            <CardContent className="p-4">
                              <div className="font-medium text-sm mb-1">
                                {project.name}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {project.description}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>

                    {/* Strengths */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <h4 className="font-semibold text-sm">Strengths</h4>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {resume.analysis.strengths.map((strength) => (
                          <div
                            key={strength}
                            className="flex items-center gap-2 p-3 rounded-lg bg-accent/50 border border-border/30"
                          >
                            <div className="w-2 h-2 rounded-full gradient-bg" />
                            <span className="text-sm">{strength}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {resumes.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="font-medium">No resumes yet</p>
          <p className="text-sm mt-1">
            Upload your first resume to get started
          </p>
        </div>
      )}
    </div>
  );
}
