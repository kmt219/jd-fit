// The only file that talks to Gemini.
// It sends the job description and resume, and asks for a fixed JSON shape back.

export type FitResult = {
  score: number;
  reason: string;
  gaps: string[];
  bullets: string[];
};

const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Gemini can be told exactly which fields to return, so there is no parsing guesswork.
const responseSchema = {
  type: "OBJECT",
  properties: {
    score: { type: "NUMBER", description: "Fit score from 0 to 10, where 10 is a perfect match. Not a percentage." },
    reason: { type: "STRING", description: "One sentence explaining the score" },
    gaps: { type: "ARRAY", items: { type: "STRING" }, description: "The three biggest gaps" },
    bullets: { type: "ARRAY", items: { type: "STRING" }, description: "Three rewritten resume bullets" },
  },
  required: ["score", "reason", "gaps", "bullets"],
};

const SYSTEM = [
  "You are a blunt technical recruiter screening one candidate for one job.",
  "Judge only from the resume text you are given. Never invent experience, employers, numbers or skills.",
  "Score from 0 to 10 for how well the resume matches this job description. 10 is a perfect match.",
  "The score is a number between 0 and 10. Never give a percentage.",
  "Gaps: the three things the job asks for that the resume does not clearly show.",
  "Bullets: three resume bullets rewritten for this job. Each starts with a verb, uses only facts",
  "already in the resume, and names the tool or outcome where the resume has one.",
].join(" ");

export async function analyzeFit(input: {
  jobDescription: string;
  resume: string;
  apiKey: string;
}): Promise<FitResult> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": input.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [
        {
          role: "user",
          parts: [{ text: `JOB DESCRIPTION:\n${input.jobDescription}\n\nRESUME:\n${input.resume}` }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema,
      },
    }),
    signal: AbortSignal.timeout(45_000),
  });

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Gemini returned ${response.status}. ${detail}`);
  }

  const data = await response.json();
  const text: string =
    data?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text ?? "")
      .join("") ?? "";

  if (!text) throw new Error("Gemini sent back an empty answer.");

  return tidy(JSON.parse(text) as Partial<FitResult>);
}

// Keep the output inside the promised shape even if the model drifts.
function tidy(raw: Partial<FitResult>): FitResult {
  const score = Math.max(0, Math.min(10, Math.round(Number(raw.score ?? 0) * 10) / 10));
  const list = (value: unknown, limit: number) =>
    (Array.isArray(value) ? value : []).map((item) => String(item).trim()).filter(Boolean).slice(0, limit);

  return {
    score,
    reason: String(raw.reason ?? "").trim(),
    gaps: list(raw.gaps, 3),
    bullets: list(raw.bullets, 3),
  };
}
