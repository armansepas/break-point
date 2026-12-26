import {
  filterChallenges,
  getLessonMetaById,
  getTopicById,
  toPublicChallenge,
} from "@/lib/manifest";
import { PracticeSession } from "@/components/PracticeSession";

export default async function PracticePage(props: {
  searchParams: Promise<{
    lesson?: string;
    topic?: string;
    interview?: string;
    difficulty?: string;
  }>;
}) {
  const sp = await props.searchParams;
  const lessonMeta = sp.lesson ? getLessonMetaById(sp.lesson) : undefined;
  const topicMeta = sp.topic
    ? getTopicById(sp.topic)
    : lessonMeta
      ? getTopicById(lessonMeta.topicId)
      : undefined;

  let matched = filterChallenges({
    lesson: sp.lesson,
    topic: sp.topic,
    interview: sp.interview,
    difficulty: sp.difficulty,
    limit: sp.interview ? undefined : 20,
  });

  // If a specific lesson has no directly-linked challenges yet, gracefully offer its topic's drills
  let subtitle = sp.difficulty
    ? `Difficulty: ${sp.difficulty}`
    : "From your library";
  if (matched.length === 0 && lessonMeta) {
    matched = filterChallenges({ topic: lessonMeta.topicId, limit: 15 });
    subtitle = `No direct cards for "${lessonMeta.title}" yet — showing ${topicMeta?.title ?? lessonMeta.topicId} drills`;
  }

  const title = lessonMeta
    ? `Practice: ${lessonMeta.title}`
    : sp.interview
      ? `Interview practice`
      : topicMeta
        ? `${topicMeta.title} Practice`
        : "Practice";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PracticeSession
        title={title}
        subtitle={subtitle}
        challenges={matched.map(toPublicChallenge)}
      />
    </main>
  );
}
