import manifest from "@break-point/content-sdk/manifest";
import { loadContentRegistry } from "@break-point/content-sdk";
export const dynamic = "force-static";
export function GET() {
  const sources = loadContentRegistry().sources.map(
    ({ id, title, docsUrl }) => ({ id, title, docsUrl, topicId: "sources" }),
  );
  return Response.json([
    ...manifest.lessons.map(({ id, title, topicId, docsUrl, description }) => ({
      id,
      title,
      topicId,
      docsUrl,
      description,
    })),
    ...sources,
  ]);
}
