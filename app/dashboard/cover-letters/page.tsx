"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import { generateCoverLetter } from "@/lib/mock-ai";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  PenTool,
  Sparkles,
  Loader2,
  Copy,
  RefreshCw,
  FileText,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

interface SavedLetter {
  id: string;
  company: string;
  role: string;
  content: string;
  created_at: string;
}

export default function CoverLettersPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [generatedLetter, setGeneratedLetter] = useState("");
  const [generating, setGenerating] = useState(false);
  const [letters, setLetters] = useState<SavedLetter[]>([]);

  const loadLetters = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from("cover_letters")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (data) setLetters(data as SavedLetter[]);
  }, [user]);

  useEffect(() => {
    loadLetters();
  }, [loadLetters]);

  const handleGenerate = async () => {
    if (!company.trim() || !role.trim()) {
      toast.error("Please enter company and role");
      return;
    }
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 2000));
    const letter = generateCoverLetter(company, role);
    setGeneratedLetter(letter);
    setGenerating(false);
  };

  const handleSave = async () => {
    if (!user || !generatedLetter) return;
    const { error } = await supabase.from("cover_letters").insert({
      user_id: user.id,
      company,
      role,
      content: generatedLetter,
    });
    if (error) {
      toast.error("Failed to save");
    } else {
      toast.success("Cover letter saved!");
      loadLetters();
      setGeneratedLetter("");
      setCompany("");
      setRole("");
    }
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard!");
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from("cover_letters")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) {
      toast.error("Delete failed");
    } else {
      toast.success("Deleted");
      loadLetters();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Cover Letters</h1>
        <p className="text-muted-foreground mt-1">
          Generate personalized cover letters for each application.
        </p>
      </div>

      {/* Generator */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Generate Cover Letter
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company">Company Name</Label>
              <Input
                id="company"
                placeholder="e.g. Razorpay"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="bg-background/50"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Job Role</Label>
              <Input
                id="role"
                placeholder="e.g. Backend Intern"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="bg-background/50"
              />
            </div>
          </div>
          <Button
            className="gradient-bg text-white border-0 hover:opacity-90"
            onClick={handleGenerate}
            disabled={generating}
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <PenTool className="w-4 h-4 mr-2" />
            )}
            {generating ? "Generating..." : "Generate Cover Letter"}
          </Button>

          {generatedLetter && (
            <div className="animate-fade-in">
              <Separator className="my-4" />
              <div className="p-4 rounded-lg bg-accent/50 border border-border/30 whitespace-pre-line text-sm leading-relaxed">
                {generatedLetter}
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(generatedLetter)}
                >
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerate}
                  disabled={generating}
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Regenerate
                </Button>
                <Button
                  size="sm"
                  className="gradient-bg text-white border-0 hover:opacity-90"
                  onClick={handleSave}
                >
                  Save
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Saved Letters */}
      {letters.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Saved Cover Letters</h2>
          {letters.map((letter) => (
            <Card key={letter.id} className="glass-card">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium">
                        {letter.company} - {letter.role}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(letter.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => handleCopy(letter.content)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(letter.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-accent/50 border border-border/30 text-sm text-muted-foreground line-clamp-4">
                  {letter.content}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
