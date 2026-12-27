import { alphabetical, byTitle } from "@/lib/library-items";
import manifest from "@break-point/content-sdk/manifest";

const counts = new Map<string, number>();
for (const question of manifest.challenges) {
  if (question.sourceType !== "interview_recall") continue;
  const [id] = question.id.split("::");
  counts.set(id, (counts.get(id) ?? 0) + 1);
}

export const subjects = manifest.topics
  .filter((topic) => topic.interviewCount > 0)
  .map((topic) => ({
    ...topic,
    sets: manifest.lessons
      .filter((note) => note.type === "interview" && note.topicId === topic.id)
      .map((note) => ({
        ...note,
        label: note.title.replace(/^.*?Interview - /, ""),
        count: counts.get(note.id) ?? 0,
      }))
      .sort((a, b) => alphabetical(a.label, b.label)),
  }))
  .sort(byTitle);
