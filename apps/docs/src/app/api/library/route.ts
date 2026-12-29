import { essentials } from "@/lib/essentials";
import manifest from "@break-point/content-sdk/manifest";
import { headingToSlug, loadContentRegistry } from "@break-point/content-sdk";
export const dynamic = "force-static";
export function GET() {
  const registry = loadContentRegistry();
  const glossary = registry.byId.get("programming-fundamentals/first-words");
  const definitions = Object.fromEntries(
    Array.from(glossary?.body.matchAll(/^## (.+)\n\n([^\n]+)/gm) ?? [])
      .filter(([, title]) => title !== "References")
      .map(([, title, body]) => [headingToSlug(title), {
        title,
        description: body.replace(/\[\[[^|]+\|([^\]]+)\]\]/g, "$1").replaceAll("`", ""),
      }]),
  );
  const sources = registry.sources.map(
    ({ id, title, docsUrl }) => ({ id, title, docsUrl, topicId: "sources" }),
  );
  return Response.json([
    ...essentials.map(({ id, topicId, title, docsUrl, description }) => ({
      id, topicId, title, docsUrl, description,
    })),
    ...manifest.lessons.map(({ id, title, topicId, docsUrl, description }) => ({
      id,
      title,
      topicId,
      docsUrl,
      description,
      definitions: glossary?.id === id ? definitions : undefined,
    })),
    ...sources,
  ]);
}
