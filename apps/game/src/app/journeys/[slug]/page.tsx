import { notFound } from "next/navigation";
import { getJourneyBySlug, getTopicById, manifest } from "@/lib/manifest";
import { JourneyMapClient } from "@/components/JourneyMapClient";

export default async function JourneyPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const journey = getJourneyBySlug(slug);
  const topic = getTopicById(slug);
  if (!journey || !topic) notFound();

  return (
    <JourneyMapClient
      journey={journey}
      quizzable={[
        ...new Set(
          manifest.challenges
            .filter((c) => c.topicId === slug)
            .map((c) => c.lessonId)
            .filter((id): id is string => !!id),
        ),
      ]}
      topicTitle={topic.title}
      topicDocsUrl={topic.docsUrl}
    />
  );
}
