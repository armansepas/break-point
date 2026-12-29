import manifest from "@break-point/content-sdk/manifest";
import selections from "./essentials.json";

type Selection = { lessons: string[]; question: string; answer: string };
const guides: Record<string, Selection> = selections;

export const essentials = manifest.topics.map((topic) => {
  const guide = guides[topic.id];
  if (!guide?.lessons.length) throw new Error("Missing 80/20 guide for " + topic.id);
  return {
    id: topic.id + "/80-20",
    topicId: topic.id,
    title: topic.title + " 80/20",
    docsUrl: "/80-20/" + topic.id,
    description: guide.question,
    guide,
    topic,
  };
});
