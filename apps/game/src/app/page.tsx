import { manifest } from "@/lib/manifest";
import { atlas } from "@/lib/expeditions";
import { DashboardClient } from "@/components/DashboardClient";
export default function PlayHomePage() {
  return (
    <DashboardClient
      atlas={atlas}
      topics={manifest.topics.map((t) => ({
        ...t,
        lessons:
          manifest.journeys
            .find((j) => j.topicId === t.id)
            ?.nodes.filter((n) => n.nodeType === "lesson")
            .map((n) => n.refId) ?? [],
      }))}
    />
  );
}
