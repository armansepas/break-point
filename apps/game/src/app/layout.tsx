import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/eb-garamond/index.css";
import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata = {
  title: "Break Point Play — Quests, Journeys & Spaced Repetition",
  description:
    "Dynamic engineering quests, topic journeys, boss battles, and FSRS spaced repetition backed by Break Point's static MDX Codex.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
