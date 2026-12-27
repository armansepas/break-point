import { roadTrials } from "@/wild/campaigns";
import { manifest } from "@/lib/manifest";
import { districts } from "@/city/districts";
import { World } from "@/city/World";
import "../adventure/wild.css";
import "./city.css";
export default function Page() {
  const lessons = Object.fromEntries(
    districts
      .flatMap((d) => [d.tasks[0], ...roadTrials(d.id).map((t) => t.task)])
      .map((task) => {
        const note = manifest.lessons.find((l) => l.id === task.lesson);
        if (!note) throw Error("Missing station guide " + task.id);
        return [task.lesson, note.docsUrl + "#adventure-practice"];
      }),
  );
  return <World lessons={lessons} />;
}
