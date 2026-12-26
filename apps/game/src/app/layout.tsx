import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Break Point Play — Quests, Journeys & Spaced Repetition",
  description: "Dynamic learning quests, topic journeys, and FSRS spaced repetition backed by Break Point's MDX Codex.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-100 antialiased">{children}</body>
    </html>
  );
}
