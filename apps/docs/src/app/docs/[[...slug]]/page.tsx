import { source, references } from "@/lib/source";
import { headingToSlug, loadContentRegistry } from "@break-point/content-sdk";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { getLessonChallengeCounts } from "@break-point/content-sdk";
import { LevelBadge, PracticeCta } from "@break-point/ui";
import { Mermaid } from "@/components/Mermaid";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

// The vault omits level badges from wikilink anchors. Keep Fumadocs’ original
// IDs for copied links and add the shorter vault target at the same heading.
function withVaultAnchor(Heading: typeof defaultMdxComponents.h2) {
  return function LinkedHeading(props: React.HTMLAttributes<HTMLHeadingElement>) {
    const alias = props.id && headingToSlug(props.id.replace(/-level(?:junior|mid|senior|nerd)$/, ""));
    return (
      <>
        {alias && alias !== props.id && (
          <span id={alias} aria-hidden="true" className="block scroll-m-28" />
        )}
        <Heading {...props} />
      </>
    );
  };
}

const challengeCounts = getLessonChallengeCounts();

const registry = loadContentRegistry();
const citations = new Map(
  references
    .getPages()
    .map((page) => [registry.byId.get(page.data.id)?.docsUrl, page]),
);
function lookup(slug?: string[]) {
  if (slug?.[0] === "sources") return citations.get("/docs/" + slug.join("/"));
  return source.getPage(slug);
}
const incoming = new Map<string, Set<(typeof registry.notes)[number]>>();
for (const n of registry.notes) {
  for (const match of n.body.matchAll(/\[\[([^\]]+)\]\]/g)) {
    const target = registry.resolveWikilink(match[1]).note;
    if (!target || target === n) continue;
    if (!incoming.has(target.id)) incoming.set(target.id, new Set());
    incoming.get(target.id)!.add(n);
  }
}

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = lookup(params.slug);
  if (!page) notFound();

  const loaded = await page.data.load();
  const MDX = loaded.body;
  const lessonId = page.data.id;
  const adventure = lessonId?.match(/^(javascript|sql|python)\/(index|game-foundations)$/)?.[1];
  const play = process.env.NEXT_PUBLIC_GAME_URL || "http://localhost:3001";
  const count = lessonId ? challengeCounts[lessonId] : undefined;

  return (
    <article>
      <h1>{page.data.title}</h1>
      <div className="byline">
        {lessonId && registry.byId.get(lessonId)?.type} ·{" "}
        {Math.max(
          1,
          Math.ceil(
            (registry.byId.get(lessonId || "")?.body.split(/\s+/).length || 1) /
              220,
          ),
        )}{" "}
        min read
      </div>
      <div className="prose">
        <MDX
          components={{
            ...defaultMdxComponents,
            h2: withVaultAnchor(defaultMdxComponents.h2),
            h3: withVaultAnchor(defaultMdxComponents.h3),
            h4: withVaultAnchor(defaultMdxComponents.h4),
            h5: withVaultAnchor(defaultMdxComponents.h5),
            h6: withVaultAnchor(defaultMdxComponents.h6),
            h1: ({ id }) => <span id={id} />,
            LevelBadge,
            PracticeCta,
            Mermaid,
          }}
        />
        {adventure && (
          <p>
            <a href={play + "/adventure?quest=" + adventure}>
              Play the {adventure === "javascript" ? "JavaScript" : adventure === "sql" ? "SQL" : "Python"} adventure ↗
            </a>
          </p>
        )}
        {lessonId && count ? (
          <PracticeCta
            lessonId={lessonId}
            challengeCount={count}
            gameBaseUrl={process.env.NEXT_PUBLIC_GAME_URL}
          />
        ) : null}
      </div>
      {lessonId && incoming.has(lessonId) && (
        <details className="references">
          <summary>Linked mentions · {incoming.get(lessonId)!.size}</summary>
          {Array.from(incoming.get(lessonId)!).map((n) => (
            <a key={n.id} href={n.docsUrl}>
              {n.title}
            </a>
          ))}
        </details>
      )}
    </article>
  );
}

export async function generateStaticParams() {
  // Next encodes each route segment during export. Fumadocs already encoded it.
  return [
    ...source
      .generateParams()
      .map(({ slug }) => ({ slug: slug.map(decodeURIComponent) })),
    ...registry.sources.map((n) => ({ slug: n.docsUrl.split("/").slice(2) })),
  ];
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = lookup(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
