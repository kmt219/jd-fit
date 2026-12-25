import { NextResponse } from "next/server";
import { analyzeFit } from "@/lib/analyze";

// Runs on the server, so the API key is never sent to the browser.
export async function POST(request: Request) {
  let body: { jobDescription?: string; resume?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send JSON with jobDescription and resume." }, { status: 400 });
  }

  const jobDescription = String(body.jobDescription ?? "").trim();
  const resume = String(body.resume ?? "").trim();

  if (jobDescription.length < 80 || resume.length < 80) {
    return NextResponse.json(
      { error: "Paste a real job description and a real resume (at least 80 characters each)." },
      { status: 400 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not set. Copy .env.example to .env.local and add your key." },
      { status: 500 },
    );
  }

  try {
    const result = await analyzeFit({ jobDescription, resume, apiKey });
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The Gemini call failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
