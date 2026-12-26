import React from "react";

export function PracticeCta({
  lessonId,
  gameBaseUrl,
  challengeCount,
}: {
  lessonId: string;
  gameBaseUrl?: string;
  challengeCount?: number;
}) {
  const base = (gameBaseUrl ?? "http://localhost:3001").replace(/\/$/, "");
  const href = `${base}/practice?lesson=${encodeURIComponent(lessonId)}`;

  return (
    <aside
      style={{
        marginTop: "2rem",
        padding: "1rem 1.25rem",
        borderRadius: "0.75rem",
        border: "1px solid rgba(148, 163, 184, 0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        flexWrap: "wrap",
      }}
    >
      <div>
        <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>Lock this in with Break Point Play</div>
        <div style={{ fontSize: "0.85rem", opacity: 0.8 }}>
          {challengeCount
            ? `${challengeCount} active-recall & battle challenges linked to this lesson.`
            : "Practice quests, spaced repetition, and boss battles linked to this lesson."}
        </div>
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          fontWeight: 600,
          fontSize: "0.85rem",
          padding: "0.5rem 0.9rem",
          borderRadius: "0.5rem",
          background: "#2563eb",
          color: "#ffffff",
          textDecoration: "none",
        }}
      >
        Practice now →
      </a>
    </aside>
  );
}
