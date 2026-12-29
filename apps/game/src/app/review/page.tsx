"use client";
import { GameTools } from "@/components/GameFrame";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { PublicChallenge } from "@/lib/manifest";
import { PracticeSession } from "@/components/PracticeSession";

export default function ReviewPage() {
  const [challenges, setChallenges] = useState<PublicChallenge[] | null>(null);

  const [failed, fail] = useState(false);
  useEffect(() => {
    fetch("/api/challenges?mode=review&limit=12")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data: { challenges?: PublicChallenge[] }) => {
        setChallenges(data.challenges ?? []);
      })
      .catch(() => fail(true));
  }, []);

  if (failed)
    return (
      <main className="wrap trial">
        Review unavailable.{" "}
        <a className="textlink" href="/review">
          Retry loading →
        </a>
      </main>
    );
  if (challenges === null) {
    return (
      <main className="mx-auto flex max-w-3xl items-center justify-center px-6 py-24 text-neutral-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span>Preparing your review…</span>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <GameTools>
        <a href="/mistakes">Book of Mistakes</a>
      </GameTools>
      <PracticeSession
        title="Daily review"
        subtitle="Questions due today come first, followed by fresh material."
        challenges={challenges}
      />
    </main>
  );
}
