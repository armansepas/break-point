import manifest from "@break-point/content-sdk/manifest";
import {
  ArrowUpRight,
  BookMarked,
  Braces,
  Database,
  Layers,
  Orbit,
  Terminal,
} from "lucide-react";

const groups = [
  ["Foundations", Terminal, [0, 1, 2, 3, 4]],
  ["Frontend", Braces, [5, 6, 7, 8, 9, 10, 11]],
  ["Backend & data", Database, [12, 13, 14, 15, 16, 17, 31]],
  ["Languages & tools", Layers, [18, 19, 20, 21, 22, 23, 30]],
  ["AI & systems", Orbit, [24, 25, 26, 27, 28, 29]],
] as const;
export default function HomePage() {
  return (
    <main>
      <header className="intro">
        <BookMarked size={34} strokeWidth={1.5} />
        <h1>Engineering library</h1>
        <p>
          {manifest.stats.lessons} notes across {manifest.stats.topics} topics.
          Start with{" "}
          <a href={manifest.journeys[0].nodes[0].docsUrl!}>how programs run</a>{" "}
          or open a notebook below.
        </p>
      </header>
      <div className="collections">
        {groups.map(([name, Icon, indices]) => (
          <section key={name}>
            <h2>
              <Icon size={19} />
              {name}
            </h2>
            {indices
              .map((i) => manifest.topics[i])
              .map((t) => (
                <a href={t.docsUrl} key={t.id}>
                  {t.title}
                  <small>{t.lessonCount || "Map"}</small>
                  <ArrowUpRight size={15} />
                </a>
              ))}
          </section>
        ))}
      </div>
    </main>
  );
}
