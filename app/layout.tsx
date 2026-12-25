import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "jd-fit",
  description: "Paste a job description and your resume. Get a fit score, the gaps, and three rewritten bullets.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">{children}</body>
    </html>
  );
}
