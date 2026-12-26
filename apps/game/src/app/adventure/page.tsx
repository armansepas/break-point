import { manifest } from "@/lib/manifest";
import { quests } from "@/wild/campaigns";
import { Adventure } from "@/wild/Adventure";
import "./wild.css";
export default async function AdventurePage({
  searchParams,
}: {
  searchParams: Promise<{ quest?: string }>;
}) {
  const { quest } = await searchParams;
  const index = Math.max(
    0,
    quests.findIndex((q) => q.language === quest),
  );
  const lessons: Record<string, string> = {};
  for (const q of quests)
    for (const stage of q.chapters)
      for (const task of stage.tasks) {
        const id = q.language + "/" + task.lesson;
        const lesson = manifest.lessons.find((n) => n.id === id);
        if (!lesson) throw new Error("Missing lesson " + id);
        lessons[id] = lesson.docsUrl + "#adventure-practice";
      }
  return <Adventure initial={index} lessons={lessons} />;
}
