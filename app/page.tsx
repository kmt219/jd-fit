"use client";

import { useState } from "react";
import ResultCard from "@/components/ResultCard";
import type { FitResult } from "@/lib/analyze";

export default function Home() {
  const [jobDescription, setJobDescription] = useState("");
  const [resume, setResume] = useState("");
  const [result, setResult] = useState<FitResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function checkFit() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, resume }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setResult(data as FitResult);
      }
    } catch {
      setError("Could not reach the server. Is the dev server running?");
    } finally {
      setLoading(false);
    }
  }

  const ready = jobDescription.trim().length >= 80 && resume.trim().length >= 80;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header>
        <h1 className="text-2xl font-semibold">jd-fit</h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Paste a job description and your resume. Get a fit score, the three biggest gaps, and three
          resume bullets rewritten for that job.
        </p>
      </header>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-300">Job description</span>
          <textarea
            value={jobDescription}
            onChange={(event) => setJobDescription(event.target.value)}
            rows={12}
            placeholder="Paste the full job posting here..."
            className="mt-2 w-full resize-y rounded-lg border border-slate-800 bg-slate-900 p-3 text-sm outline-none focus:border-slate-600"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Your resume</span>
          <textarea
            value={resume}
            onChange={(event) => setResume(event.target.value)}
            rows={12}
            placeholder="Paste your resume text here..."
            className="mt-2 w-full resize-y rounded-lg border border-slate-800 bg-slate-900 p-3 text-sm outline-none focus:border-slate-600"
          />
        </label>
      </div>

      <button
        onClick={checkFit}
        disabled={!ready || loading}
        className="mt-6 rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {loading ? "Reading..." : "Check fit"}
      </button>
      {!ready && (
        <p className="mt-2 text-xs text-slate-500">Both boxes need at least 80 characters.</p>
      )}

      {error && (
        <p className="mt-6 rounded-lg border border-red-900 bg-red-950/60 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-8">
          <ResultCard result={result} />
        </div>
      )}

      <footer className="mt-12 text-xs text-slate-500">
        Next.js + Tailwind, one server route, Gemini for the analysis. The API key stays on the server.
      </footer>
    </main>
  );
}
