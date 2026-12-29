import { ArrowLeft, ArrowRight, Map as MapIcon } from "lucide-react";

import type { ContentNote, ContentRegistry } from "@break-point/content-sdk";

const base = (process.env.NEXT_PUBLIC_DOCS_BASE_PATH || "").replace(/\/$/, "");

export function LessonNavigation({ note, registry }: {
  note?: ContentNote;
  registry: ContentRegistry;
}) {
  // The vault footer also defines independent reading groups within a topic.
  const footer = note?.body.match(/^> \[!lesson-nav\] (.+)\r?\n> (.+)$/m);
  if (!footer || !note) return null;
  const [, progress, row] = footer;
  const links = Array.from(row.matchAll(/\[\[([^|]+)\|([^\]]+)\]\]/g), ([, stem, label]) => {
    const { url, note: target } = registry.resolveWikilink(stem);
    if (!url) throw new Error(`Missing reading link from ${note.id} to ${stem}`);
    return { href: base + url, label, target };
  });
  const map = links.find(({ label }) => !label.includes("→") && !label.includes("←"));
  if (!map) throw new Error(`Missing reading map for ${note.id}`);

  const direction = (rel: "prev" | "next") => {
    const next = rel === "next";
    const link = links.find(({ label }) => next ? label.startsWith("Next →") : label === "← Previous");
    if (!link?.target) return null;
    const prefix = progress.split(" · ")[0] + " ";
    const title = link.target.title;
    const shortTitle = title.startsWith(prefix) && !link.target.stem.startsWith("_")
      ? title.slice(prefix.length).replace(/^- /, "")
      : title;
    return (
      <a rel={rel} href={link.href}>
        <span>
          {!next && <ArrowLeft size={17} aria-hidden />}
          {next ? "Next" : "Previous"}
          {next && <ArrowRight size={17} aria-hidden />}
        </span>
        {shortTitle}
      </a>
    );
  };

  return (
    <nav className="lesson-nav" aria-label="Lesson navigation">
      <div>
        <span>{progress}</span>
        <a href={map.href}>
          <MapIcon size={15} aria-hidden />
          {map.label}
        </a>
      </div>
      {direction("prev")}
      {direction("next")}
    </nav>
  );
}
