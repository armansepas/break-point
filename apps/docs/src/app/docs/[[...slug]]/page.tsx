import { source } from "@/lib/source";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { getLessonChallengeCounts } from "@break-point/content-sdk";
import { LevelBadge, PracticeCta } from "@break-point/ui";
import { Mermaid } from "@/components/Mermaid";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const challengeCounts = getLessonChallengeCounts();

export default async function Page(props: { params: Promise<{ slug?: string[] }> }) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const loaded = await page.data.load();
  const MDX = loaded.body;
  const lessonId = page.data.id;
  const count = lessonId ? challengeCounts[lessonId] : undefined;

  return (
    <DocsPage toc={loaded.toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      {page.data.description ? <DocsDescription>{page.data.description}</DocsDescription> : null}
      <DocsBody>
        <MDX
          components={{
            ...defaultMdxComponents,
            LevelBadge,
            PracticeCta,
            Mermaid,
          }}
        />
        {lessonId ? (
          <PracticeCta
            lessonId={lessonId}
            challengeCount={count}
            gameBaseUrl={process.env.NEXT_PUBLIC_GAME_URL}
          />
        ) : null}
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  // Next encodes each route segment during export. Fumadocs already encoded it.
  return source.generateParams().map(({ slug }) => ({ slug: slug.map(decodeURIComponent) }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
