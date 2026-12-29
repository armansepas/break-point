import { atlas } from "@/lib/expeditions";
import { manifest } from "@/lib/manifest";
import { marks, quests, extra } from "@/wild/campaigns";
import { stops } from "@/city/order";
import { workshops } from "@/city/workshops";
import { beacons, routes } from "../arcade/rules";
import { Progress } from "./Progress";
import "./progress.css";

// Only send membership IDs to the dashboard, never the encounters or solutions.
export default function Page() {
  return (
    <Progress
      catalog={{
        regions: atlas,
        lessons: manifest.journeys
          .map((j) => ({
            name: manifest.topics.find((t) => t.id === j.slug)?.title ?? j.slug,
            href: "/journeys/" + j.slug,
            ids: j.nodes
              .filter((n) => n.nodeType === "lesson")
              .map((n) => n.refId),
          }))
          .filter((g) => g.ids.length),
        arenas: quests.map((q) => ({
          name: q.name,
          href: "/adventure?quest=" + q.language,
          ids: q.chapters.flatMap((c) =>
            c.tasks.map((t) => q.language + "/" + t.id),
          ),
          patrol: q.chapters.flatMap((_, i) =>
            extra(q, i).map((t) => q.language + "/" + t.id),
          ),
        })),
        hunts: marks.filter((id) => id.startsWith("hunt/")),
        drift: marks.filter((id) => id.startsWith("drift/")),
        receipt: stops.map(([z, k]) => workshops[z][k].id),
        workshops: marks.filter((id) => id.startsWith("workshop/")),
        city: marks.filter((id) => id.startsWith("city/")),
        roads: marks.filter((id) => id.startsWith("road/")),
        beacons: beacons.map((b) => b.id),
        deliveries: routes.map((r) => r.id),
      }}
    />
  );
}
