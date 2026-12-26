import type { PublicChallenge } from "@/lib/manifest";
import { docs } from "@/lib/world";

export function RecallAnswer({ answer, card }: { answer: string; card: PublicChallenge }) {
  const text = answer
    .replace(/^\*\*Learn it:?\*\*.*$/gim, "")
    .replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (_, target, label) => label || target)
    .trim();
  return (
    <>
      {text.split(/(```[\s\S]*?```|\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part, index) => {
        if (part.startsWith("```"))
          return <pre key={index} className="overflow-x-auto"><code>{part.replace(/^```[^\n]*\n/, "").slice(0, -3)}</code></pre>;
        if (part.startsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
        if (part.startsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
        return part;
      })}
      {card.docsUrl && (
        <a className="mt-4 block underline" href={docs + card.docsUrl} target="_blank" rel="noreferrer">
          {card.lessonTitle} {card.lessonAnchor && "· " + card.lessonAnchor} ↗
        </a>
      )}
    </>
  );
}
