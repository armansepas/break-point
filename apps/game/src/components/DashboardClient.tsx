"use client";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Search,
  Star,
  BookOpen,
  Check,
  Shield,
  Swords,
  FlaskConical,
  Crosshair,
} from "lucide-react";
import Link from "next/link";
import type { ContentManifest } from "@break-point/content-sdk";
import type { UserDashboardState } from "@/lib/progress-service";
import { regions, roles, docs, imageFor, localSet } from "@/lib/world";

export function DashboardClient({
  topics,
  atlas,
}: {
  topics: (ContentManifest["topics"][number] & { lessons: string[] })[];
  atlas: string[][][];
}) {
  const [index, choose] = useState(0),
    [role, pick] = useState(0),
    [search, query] = useState(""),
    [filter, setFilter] = useState("All");
  const [me, setMe] = useState<UserDashboardState>(),
    [solved, setSolved] = useState<string[]>([]),
    [read, setRead] = useState<string[]>([]);
  useEffect(() => {
    pick(Number(localStorage.getItem("bp:role")) || 0);
    choose(Number(localStorage.getItem("bp:region")) || 0);
    fetch("/api/me")
      .then((r) => r.json())
      .then((d: UserDashboardState) => {
        setMe(d);
        setRead(d.mode === "guest" ? localSet("read") : d.completedLessonIds);
        setSolved(
          d.mode === "guest" ? localSet("solved") : d.solvedChallengeIds,
        );
      })
      .catch(() => {});
  }, []);
  const progress = atlas.map(
    (paths) =>
      paths.filter((cards) => cards.every((id) => solved.includes(id))).length,
  );
  const relics = progress.filter((v) => v === 3).length;
  const region = regions[index],
    clears = progress.reduce((a, b) => a + b, 0);
  function travel(i: number) {
    i = (i + 4) % 4;
    choose(i);
    localStorage.setItem("bp:region", String(i));
  }
  const shown = topics.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" ||
        (filter === "With drills"
          ? t.interviewCount + t.gameCount > 0
          : t.lessons.some((id) => read.includes(id)))),
  );
  return (
    <main className="world">
      <section
        className="panorama"
        style={{ backgroundImage: imageFor(index) }}
      >
        <div className="wrap">
          <div key={index} className="story">
            <div className="eyebrow">
              <Compass size={16} /> Region 0{index + 1} &nbsp; / &nbsp; The
              Starfall Road
            </div>
            <h1>{region.name}</h1>
            <p>{region.story}</p>
            <div className="actions">
              <Link className="gold" href="/world">Saffron City <Compass size={17}/></Link>
              <Link href={index===3?"/games/region-3":"/adventure?quest="+region.topics[0]}>
                {index===3?"Visit the Rift":"Enter adventure"}
                <ArrowRight size={17} />
              </Link>
              <Link href={"/games/region-"+index}>Classic trials</Link>
              <a href="#journeys">Browse journeys</a>
              <a href={docs + "/interviews"}>Interviews by subject</a>
            </div>
          </div>
          <div className="switches">
            <button
              aria-label="Previous region"
              onClick={() => travel(index - 1)}
            >
              <ChevronLeft />
            </button>
            <button aria-label="Next region" onClick={() => travel(index + 1)}>
              <ChevronRight />
            </button>
          </div>
        </div>
      </section>
      <div className="wrap">
        <section className="regions" aria-label="Travel to a region">
          {regions.map((r, i) => (
            <button
              aria-pressed={i === index}
              key={r.name}
              onClick={() => travel(i)}
            >
              <div style={{ backgroundImage: imageFor(i) }} />
              <span>
                <strong>{r.name}</strong>
                <small>{progress[i]} / 3 trials</small>
              </span>
              {i === index && <Star size={14} fill="currentColor" />}
            </button>
          ))}
        </section>
        <div className="split" id="journeys">
          <section>
            <div className="eyebrow">Field guides</div>
            <h2>Learning journeys</h2>
            <div className="filters">
              {["All", "In progress", "With drills"].map((f) => (
                <button
                  aria-pressed={filter === f}
                  key={f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
              <label>
                <Search size={16} />
                <input
                  placeholder="Find a topic"
                  aria-label="Find a topic"
                  value={search}
                  onChange={(e) => query(e.target.value)}
                />
              </label>
            </div>
            {shown.map((t) => {
              const count = t.lessons.filter((id) => read.includes(id)).length;
              return (
                <a
                  key={t.id}
                  className="line"
                  href={
                    t.lessons.length || t.interviewCount
                      ? "/journeys/" + t.id
                      : docs + t.docsUrl
                  }
                >
                  <BookOpen size={19} />
                  <span>
                    <b>{t.title}</b>
                    <small>
                      {t.lessons.length
                        ? count + " of " + t.lessons.length + " lessons"
                        : t.interviewCount
                          ? "Practice bank"
                          : "Read in library"}
                      {t.interviewCount
                        ? "  ·  " + t.interviewCount + " drills"
                        : ""}
                    </small>
                  </span>
                  {t.lessons.length > 0 && (
                    <progress value={count} max={t.lessons.length} />
                  )}
                  <ChevronRight size={17} />
                </a>
              );
            })}
            {!shown.length && (
              <p className="muted">
                No journeys here yet. Choose All or clear your search.
              </p>
            )}
          </section>
          <aside>
            <div className="eyebrow">
              Character · {me?.user?.name || "Guest"}
            </div>
            <h2>{roles[role].name}</h2>
            <div className="roles">
              {[Shield, FlaskConical, Crosshair].map((Icon, i) => (
                <button
                  key={i}
                  aria-pressed={i === role}
                  onClick={() => {
                    pick(i);
                    localStorage.setItem("bp:role", String(i));
                  }}
                >
                  <Icon size={22} />
                  {roles[i].name}
                </button>
              ))}
            </div>
            <p>{roles[role].skill}</p>
            <p>
              {clears} trials mastered · {relics} / 4 relics
            </p>
            <div className="collection">
              {regions.map((r, i) => (
                <a
                  key={r.name}
                  href={"/games/region-" + i}
                  title={r.relic}
                  aria-label={
                    r.relic + (progress[i] === 3 ? " collected" : " locked")
                  }
                  className={progress[i] === 3 ? "earned" : ""}
                >
                  <Star size={18} />
                </a>
              ))}
            </div>
            <p>
              {
                [
                  "Earn a relic to carry another potion.",
                  "Extra potion unlocked.",
                  "Extra heart and potion unlocked.",
                  "A ward now absorbs your first miss.",
                  "All guardians defeated. The road is open.",
                ][relics]
              }
            </p>
            {me?.mode === "authenticated" ? (
              <>
                <p>
                  Level {me.profile.level} · {me.profile.xpTotal} XP
                </p>
                <progress value={me.profile.progressPercent} max="100" />
              </>
            ) : (
              <p>Guest progress stays on this device.</p>
            )}
            <h3>Region quests</h3>
            {region.trails.map((name, i) => (
              <Link key={name} className="line" href={"/games/region-" + index}>
                {atlas[index][i].every((id) => solved.includes(id)) ? (
                  <Check size={16} />
                ) : (
                  <Swords size={16} />
                )}
                <span>
                  {name}
                  <small>
                    {topics.find((t) => t.id === region.topics[i])?.title}
                  </small>
                </span>
                <ChevronRight size={15} />
              </Link>
            ))}
            <Link href="/review" className="textlink">
              Daily review {me?.dueReviewsCount || ""} →
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
