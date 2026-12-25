# jd-fit

Paste a job description and your resume, and get back:

- a fit score out of 10 with one line of reasoning
- the three biggest gaps between your resume and that job
- three resume bullets rewritten for that job

It runs on Gemini and returns a fixed JSON shape, so the UI never has to guess what the model meant.

**Live demo:** run it locally in about a minute (steps below). You need a free Gemini API key.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Gemini API (`gemini-3.5-flash`) called from a server route handler
- No database, no auth, no client-side key

## Run it

```bash
npm install
cp .env.example .env.local     # then paste your key into .env.local
npm run dev                    # http://localhost:3000
```

Get a free key at <https://aistudio.google.com/apikey>.

`.env.local` is gitignored. The key is read only on the server, in `app/api/analyze/route.ts`.

## How it works

1. `app/page.tsx` is a client component with two textareas and a button. On click it POSTs `{ jobDescription, resume }` to `/api/analyze`.
2. `app/api/analyze/route.ts` validates the input, reads `GEMINI_API_KEY` from the environment, and calls `analyzeFit()`.
3. `lib/analyze.ts` sends both texts to Gemini with a `responseSchema`, so the model has to answer with `score`, `reason`, `gaps` and `bullets`. The result is clamped to the promised shape and returned as JSON.
4. `components/ResultCard.tsx` renders it.

That is the whole app: two textareas, one server route, one function that calls the model.

## Env vars

| Name | Required | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | yes | none |
| `GEMINI_MODEL` | no | `gemini-3.5-flash` |

## Notes

- The prompt tells the model to judge only from the resume text and never invent experience. It rewrites bullets, it does not make things up.
- Inputs under 80 characters are rejected so the model is not asked to score an empty page.
