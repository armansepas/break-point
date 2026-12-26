"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { PublicChallenge } from "@/lib/manifest";
import { PracticeSession } from "@/components/PracticeSession";

export default function ReviewPage() {
  const [challenges, setChallenges] = useState<PublicChallenge[] | null>(null);

  useEffect(() => {
    fetch("/api/challenges?mode=review&limit=12")
      .then((r) => (r.ok ? r.json() : { challenges: [] }))
      .then((data: { challenges?: PublicChallenge[] }) => {
        setChallenges(data.challenges ?? []);
      })
      .catch(() => setChallenges([]));
  }, []);

  if (challenges === null) {
    return (
      <main className="mx-auto flex max-w-3xl items-center justify-center px-6 py-24 text-neutral-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span>Loading your FSRS review deck…</span>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PracticeSession
        title="Daily Spaced-Repetition Review"
        subtitle="Prioritizes overdue FSRS cards from your SQLite/Turso profile, topped up with fresh challenges."
        challenges={challenges}
      />
    </main>
  );
}
