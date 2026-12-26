import React from "react";

const COLORS: Record<string, string> = {
  junior: "#16a34a",
  mid: "#2563eb",
  senior: "#9333ea",
  nerd: "#dc2626",
};

export function LevelBadge({
  level,
}: {
  level: "junior" | "mid" | "senior" | "nerd";
}) {
  const color = COLORS[level] ?? "#64748b";
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: "0.72rem",
        fontWeight: 600,
        padding: "0.1rem 0.45rem",
        borderRadius: "9999px",
        background: color + "18",
        color: "var(--accent)",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        verticalAlign: "middle",
        marginLeft: "0.35rem",
      }}
    >
      {level}
    </span>
  );
}
