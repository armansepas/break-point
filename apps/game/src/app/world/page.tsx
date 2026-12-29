import { hunts } from "@/drift/hunts";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { workshops } from "@/city/workshops";
import { roadTrials } from "@/wild/campaigns";
import { manifest } from "@/lib/manifest";
import { districts } from "@/city/districts";
import { Archive } from "@/city/Archive";
import { Drift } from "@/drift/Drift";
import "./drift.css";
import "../adventure/wild.css";
import "./city.css";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const { track } = await searchParams;
  if (!track || !["map", "order", "hunt"].includes(track)) {
    const links = [
      "how-programs-run",
      "testing-basics",
      "graphs-bfs-and-dfs",
    ].map(
      (id) =>
        manifest.lessons.find((l) => l.id === "programming-fundamentals/" + id)!
          .docsUrl + "#how-it-works",
    );
    for (const h of hunts) {
      const lesson = manifest.lessons.find(
        (l) => l.id === "javascript/" + h.lesson,
      );
      if (!lesson) throw Error("Missing hunt lesson " + h.lesson);
      links.push(lesson.docsUrl + "#adventure-practice");
    }
    links.push(
      manifest.lessons.find(
        (l) => l.id === "programming-fundamentals/first-words",
      )!.docsUrl,
    );
    const readings = hunts.map((h) => {
      if (!h.region) return "";
      const [id, anchor] = h.region.reading.split("#");
      const note = manifest.lessons.find((l) => l.id === id);
      if (!note) throw Error("Missing regional reading " + id);
      return note.docsUrl + "#" + anchor;
    });
    return <Drift links={[...links, ...readings]} />;
  }
  const lessons = Object.fromEntries(
    districts
      .flatMap((d) => [d.tasks[0], ...roadTrials(d.id).map((t) => t.task)])
      .map((task) => {
        const note = manifest.lessons.find((l) => l.id === task.lesson);
        if (!note) throw Error("Missing station guide " + task.id);
        return [task.lesson, note.docsUrl + "#adventure-practice"];
      }),
  );
  const files = Object.fromEntries(
    [...new Set(workshops.flat().map((s) => s.file))].map((name) => {
      const text = readFileSync(
        join(process.cwd(), "../../labs/saffron", name),
        "utf8",
      );
      return [
        name,
        text.replace(
          /^( +(?:POSTGRES_PASSWORD|DATABASE_URL):).*$/gm,
          "$1 [local configuration omitted]",
        ),
      ];
    }),
  );
  return <Archive track={track} lessons={lessons} files={files} />;
}
