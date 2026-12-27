"use client";
import { useEffect, useState } from "react";
import type { ManifestJourney } from "@break-point/content-sdk";
import { Check, ArrowUpRight, BookOpen, Swords, Brain } from "lucide-react";
import { docs, localSet, regions, imageFor } from "@/lib/world";
import { LessonDrawer } from "./LessonDrawer";

export function JourneyMapClient({
  journey,
  topicTitle,
  topicDocsUrl,
  quizzable,
}: {
  journey: ManifestJourney;
  topicTitle: string;
  topicDocsUrl: string;
  quizzable: string[];
}) {
  const [done, setDone] = useState<string[]>([]),
    [note, open] = useState<string | null>(null);
  const lessons = journey.nodes.filter((n) => n.nodeType === "lesson");
  const extras = journey.nodes.filter((n) => n.nodeType !== "lesson");
  const [drills, toggle] = useState(!lessons.length);
  const region = regions.findIndex((r) => r.topics.includes(journey.slug));
  const [failed,fail]=useState(false);
  useEffect(() => {
    fetch("/api/me")
      .then((r) => {if(!r.ok)throw Error();return r.json()})
      .then((d) =>
        setDone(d.mode === "guest" ? localSet("read") : d.completedLessonIds),
      )
      .catch(() => fail(true));
  }, []);
  if(failed)return <main className="wrap trial">Progress unavailable. <a className="textlink" href="">Retry loading →</a></main>;
  const next = lessons.find((n) => !done.includes(n.refId)),
    count = lessons.filter((n) => done.includes(n.refId)).length;
  return (
    <main className="wrap trail">
      <a href="/#journeys" className="textlink">
        ← Learning journeys
      </a>
      {journey.slug==="programming-fundamentals" && <div className="next-trial"><a href="/arcade/beacon">Practice binary · Beacon keeper →</a><a href="/arcade/dispatch">Stacks and queues · Night dispatch →</a></div>}
      <div
        className="chapter"
        style={{
          backgroundImage: imageFor(
            region < 0 ? journey.slug.length % 4 : region,
          ),
        }}
      >
        <div>
          <div className="eyebrow">
            {lessons.length
              ? count + " of " + lessons.length + " lessons"
              : "Interview practice"}
          </div>
          <h1>{topicTitle}</h1>
          {next ? (
            <button className="gold" onClick={() => open(next.refId)}>
              {count ? "Continue reading" : "Start reading"}{" "}
              <BookOpen size={16} />
            </button>
          ) : (
            <a className="gold" href={docs + topicDocsUrl}>
              Open notebook ↗
            </a>
          )}
        </div>
      </div>
      <div className="route">
        <section>
          <div className="filters">
            {!!lessons.length && (
              <button aria-pressed={!drills} onClick={() => toggle(false)}>
                Lessons · {lessons.length}
              </button>
            )}
            {!!extras.length && (
              <button aria-pressed={drills} onClick={() => toggle(true)}>
                Checkpoints · {extras.length}
              </button>
            )}
          </div>
          {(drills ? extras : lessons).map((n, i) => {
            const title = n.title
              .replace(topicTitle + " ", "")
              .replace("Interview - ", "");
            const isQuiz = n.nodeType === "interview_drill";
            return drills ? (
              <a
                className="line"
                href={
                  isQuiz
                    ? "/practice?interview=" + encodeURIComponent(n.refId)
                    : "/games/" + n.refId.split(":")[0]
                }
                key={n.id}
              >
                {isQuiz ? <Brain size={17} /> : <Swords size={17} />}
                <span>{title}</span>→
              </a>
            ) : (
              <div key={n.id} className="line">
                {done.includes(n.refId) ? (
                  <Check size={17} />
                ) : (
                  <small>{String(i + 1).padStart(2, "0")}</small>
                )}
                <button className="read-title" onClick={() => open(n.refId)}>
                  {title}
                </button>
                {quizzable.includes(n.refId) && (
                  <a
                    className="drill"
                    href={"/practice?lesson=" + encodeURIComponent(n.refId)}
                  >
                    Quiz
                  </a>
                )}
                {n.docsUrl && (
                  <a title="Open full note" href={docs + n.docsUrl}>
                    <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            );
          })}
        </section>
        <aside>
          <div className="eyebrow">Notebook</div>
          <a className="textlink" href={docs + topicDocsUrl}>
            Read in the library ↗
          </a>
          {["javascript", "sql", "python"].includes(journey.slug) && (
            <p>
              <a className="textlink" href={"/adventure?quest=" + journey.slug}>
                Play the {topicTitle} adventure →
              </a>
            </p>
          )}
          {region >= 0 && (
            <a
              className="warden"
              style={{ backgroundImage: imageFor(region, true) }}
              href={"/games/region-" + region}
            >
              <span>{regions[region].name} trials →</span>
            </a>
          )}
        </aside>
      </div>
      <LessonDrawer
        lessonId={note}
        onClose={() => open(null)}
        onCompleted={(id) => setDone((old) => [...old, id])}
      />
    </main>
  );
}
