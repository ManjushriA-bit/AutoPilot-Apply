import { NextResponse } from "next/server";
import { analyzeResume as mockAnalyzeResume } from "@/lib/mock-ai";
import { GoogleGenerativeAI } from "@google/generative-ai";

const geminiApiKey = process.env.GEMINI_API_KEY;
const genAI = geminiApiKey ? new GoogleGenerativeAI(geminiApiKey) : null;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const resumeText = body.resumeText?.trim() || "";
    const resumePath = body.resumePath;
    const fileName = body.fileName || "uploaded resume";

    const promptText = resumeText
      ? resumeText
      : resumePath
      ? `Analyze this resume file named "${fileName}" stored at path "${resumePath}". Use the file metadata to generate an AI-powered resume summary, skills list, projects, strengths, and experience level.`
      : "";

    if (!promptText) {
      return NextResponse.json(
        { error: "No resume content provided." },
        { status: 400 }
      );
    }

    if (!genAI) {
      return NextResponse.json(mockAnalyzeResume());
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
    });

    const prompt = `Analyze this resume and return ONLY valid JSON.

{
  "summary": "",
  "skills": [],
  "projects": [
    {
      "name": "",
      "description": ""
    }
  ],
  "strengths": [],
  "experienceLevel": ""
}

Resume:
${resumeText}`;

    const result = await model.generateContent(prompt);
    const responseText = await result.response.text();
    const analysis = JSON.parse(responseText);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analyze resume error:", error);
    return NextResponse.json(
      { error: "Failed to analyze resume" },
      { status: 500 }
    );
  }
}
