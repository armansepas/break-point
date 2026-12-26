import manifest from "@break-point/content-sdk/manifest";
export const dynamic = "force-static";
export function GET() {
  return Response.json(manifest.lessons.map(({id,title,topicId,docsUrl})=>({id,title,topicId,docsUrl})));
}
