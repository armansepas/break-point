import { GameLink, PracticeCta } from "@/components/GameLink";
import { vercelGame } from "@/lib/game";
import { LessonNavigation } from "@/components/LessonNavigation";
import { LinkPreview } from "@/components/LinkPreview";
import { source, references } from "@/lib/source";
import { headingToSlug, loadContentRegistry } from "@break-point/content-sdk";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { getLessonChallengeCounts } from "@break-point/content-sdk";
import { LevelBadge } from "@break-point/ui";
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
const previews = new Map<string, string>();
function previewText(markdown: string) {
  const text = markdown
    .replace(/\[\[([^\]]+)\]\]/g, (_, target: string) => target.split("|").pop()!)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\[\^[^\]]+\]|`|\*\*|#level\/\w+/g, "")
    .replace(/\s+/g, " ").trim();
  return text.length > 265 ? text.slice(0, 260).replace(/\s+\S*$/, "") + "…" : text;
}
for (const note of [...registry.notes, ...registry.sources]) {
  const description = note.frontmatter.description;
  const prose = note.body.replace(/^```[^\n]*\n[\s\S]*?^```/gm, "");
  const abstract = prose.match(/^> \[!abstract\]\s+(.+)$/m)?.[1];
  const intro = prose.split(/\n\s*\n/).find(p => /^[\p{L}]/u.test(p.trim()) && p.length > 40);
  const fallback = note.type === "interview"
    ? "Practice " + note.title + " with hints and worked answers."
    : note.title;
  previews.set(note.docsUrl, previewText(
    typeof description === "string" && description ? description : abstract || intro || fallback,
  ));
  for (const section of prose.split(/^#{2,6} /m).slice(1)) {
    const [heading, ...lines] = section.split("\n");
    const first = lines.join("\n").trim().split(/\n\s*\n/)[0];
    if (!first || /^[|#<>~-]/.test(first)) continue;
    const plain = previewText(first);
    if (plain.length >= 15) previews.set(note.docsUrl + "#" + headingToSlug(heading), plain);
  }
}
function LessonLink(props: React.ComponentProps<"a">) {
  if (props.href?.startsWith(vercelGame + "/")) {
    return <GameLink {...props} href={props.href.slice(vercelGame.length)} />;
  }
  const href = props.href?.replace(process.env.NEXT_PUBLIC_DOCS_BASE_PATH || "", "");
  const preview = href && (previews.get(href) ?? previews.get(href.split("#")[0]));
  const Anchor = defaultMdxComponents.a;
  return <Anchor {...props} data-preview={preview || undefined} />;
}

const citations = new Map(
  references
    .getPages()
    .map((page) => [registry.byId.get(page.data.id)?.docsUrl, page]),
);
// Existing bookmarks keep working after a lesson is renamed in the vault.
const previousPaths: Record<string, string> = {
  "JavaScript/JavaScript Scenario - Importing Sparse Salaries": "JavaScript/JavaScript Scenario - Importing Sparse Prices",
  "JavaScript/JavaScript Scenario - A Failing Company Batch": "JavaScript/JavaScript Scenario - A Failing Restaurant Batch",
  "JavaScript/JavaScript Scenario - Duplicate Jobs Across Pages": "JavaScript/JavaScript Scenario - Duplicate Dishes Across Pages",
  "JavaScript/JavaScript Capstone - Searchable Job Feed": "JavaScript/JavaScript Capstone - Searchable Menu",
  "TypeScript/TypeScript Capstone - Job Board Domain and API Client": "TypeScript/TypeScript Capstone - Saffron Domain and API Client",
  "TypeScript/Interview/TypeScript Interview - Modeling Job Data": "TypeScript/Interview/TypeScript Interview - Modeling Dish Data",
  "Zod/Zod Scenario - Validate Job Postings from an ATS Webhook": "Zod/Zod Scenario - Validate Menu Updates from a POS Webhook",
  "Zod/Zod Capstone - Job Board Shared Validators": "Zod/Zod Capstone - Saffron Shared Validators",
  "TanStack Form/TanStack Form Capstone - Multi-Step Job Application": "TanStack Form/TanStack Form Capstone - Multi-Step Checkout",
  "Job Board/_Job Board": "Saffron/_Saffron",
  "Auth Concepts/Auth Concepts Capstone - Job Board Token API": "Auth Concepts/Auth Concepts Capstone - Saffron Token API",
  "Caching/Caching Scenario - Salary Insights Under a Staleness Budget": "Caching/Caching Scenario - Price Insights Under a Staleness Budget",
  "Caching/Caching Capstone - Jobs API Cache Layer": "Caching/Caching Capstone - Dishes API Cache Layer",
  "FastAPI/FastAPI Application Workflow": "FastAPI/FastAPI Order Workflow",
  "FastAPI/Interview/FastAPI Interview - Job Operations": "FastAPI/Interview/FastAPI Interview - Dish Operations",
  "System Design/System Design Scenario - Daily Job Alert Emails": "System Design/System Design Scenario - Daily Menu Emails",
  "Rust/Rust Option and Job Lookup": "Rust/Rust Option and Dish Lookup",
  "Rust/RustJX Visible Jobs": "Rust/RustJX Visible Dishes"
};

function lookup(slug?: string[]) {
  if (slug?.[0] === "sources") return citations.get("/docs/" + slug.join("/"));
  const renamed = previousPaths[slug?.map(decodeURIComponent).join("/") ?? ""];
  return source.getPage(renamed ? renamed.split("/").map(encodeURIComponent) : slug);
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
  const count = lessonId ? challengeCounts[lessonId] : undefined;

  return (
    <article>
      <LinkPreview />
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
            a: LessonLink,
            // Render the vault footer after citations and practice links.
            blockquote: (props) =>
              "data-callout" in props && props["data-callout"] === "lesson-nav"
                ? null
                : <blockquote {...props} />,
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
        {(lessonId?.startsWith("saffron/") || lessonId==="job-board/index") && <GameLink href="/world?track=map">Open the exercise archive ↗</GameLink>}
        {adventure && (
          <p>
            <GameLink href={"/adventure?quest=" + adventure}>
              Play the {adventure === "javascript" ? "JavaScript" : adventure === "sql" ? "SQL" : "Python"} adventure ↗
            </GameLink>
            {" · "}<GameLink href={"/seedbot?lang=" + adventure}>Program Pip in Seedbot ↗</GameLink>
          </p>
        )}
        {lessonId && count ? (
          <PracticeCta
            lessonId={lessonId}
            challengeCount={count}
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
      {lessonId && <LessonNavigation note={registry.byId.get(lessonId)} registry={registry} />}
    </article>
  );
}

export async function generateStaticParams() {
  // Next encodes each route segment during export. Fumadocs already encoded it.
  return [
    ...source
      .generateParams()
      .map(({ slug }) => ({ slug: slug.map(decodeURIComponent) })),
    ...Object.keys(previousPaths).map((path) => ({ slug: path.split("/") })),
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
