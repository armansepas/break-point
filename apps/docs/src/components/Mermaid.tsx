"use client";
import { useTheme } from "next-themes";

import { useEffect, useId, useState } from "react";

export function Mermaid({ chart }: { chart: string }) {
  const { resolvedTheme } = useTheme();
  const id = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function render() {
      try {
        const mermaid = (await import("mermaid")).default;
        const isDark = document.documentElement.classList.contains("dark");
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: isDark ? "dark" : "default",
          fontFamily: "inherit",
        });
        // Strip Obsidian-specific `class ... internal-link` styling directive if present
        const cleaned = chart.replace(
          /^\s*class\s+[^\n]+internal-link\s*$/gm,
          "",
        );
        const result = await mermaid.render(`mmd-${id}`, cleaned);
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message || "Failed to render diagram");
        }
      }
    }
    void render();
    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  if (error) {
    return (
      <pre className="my-4 overflow-x-auto rounded-lg border p-4 text-xs opacity-80">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <div
      className="my-6 flex justify-center overflow-x-auto rounded-xl border border-neutral-200/80 bg-white/60 p-4 dark:border-neutral-800 dark:bg-neutral-950/60"
      aria-live="polite"
    >
      {svg ? (
        <div dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <span className="text-xs opacity-50">Rendering diagram…</span>
      )}
    </div>
  );
}
