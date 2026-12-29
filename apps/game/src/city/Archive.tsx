"use client";
import {GameTools} from "@/components/GameFrame";
import { useState } from "react";
import { Experiment } from "./Experiment";
import { Workshop, RouteMap, type Library } from "./Workshop";
import { districts } from "./districts";
import { orderProgress } from "./order";
import { docs } from "../lib/world";
import { Challenge } from "../wild/Challenge";
import { roadTrials } from "../wild/campaigns";
import { useJournal } from "../wild/useJournal";
export function Archive({
  track,
  files,
  lessons,
}: {
  track: string;
  files: Library;
  lessons: Record<string, string>;
}) {
  const [mode, set] = useState(track),
    [zone, area] = useState(0),
    [section, pick] = useState(0),
    [trial, select] = useState(-1);
  const { save, status, persist } = useJournal("city", (s) => {
    const [i, k] = orderProgress(s.marks).next ?? [0, 0];
    area(i);
    pick(k);
  });
  if (!save)
    return (
      <main className="wrap">
        {status} <a href="/world">Driftline</a>
      </main>
    );
  const earned = save.marks,
    win = (id: string) =>
      persist({ ...save, marks: [...new Set([...earned, id])] });
  const d = districts[zone],
    trials = [
      ...d.tasks.map((task) => ({
        task,
        mark: "city/" + d.id + "/" + task.id,
        language: d.language,
      })),
      ...roadTrials(d.id),
    ],
    t = trials[trial];
  function travel(i: number, k = 1) {
    area(i);
    pick(k);
    set("order");
  }
  return (
    <main className="city">
      <div className="archive">
        <div className="encounter-body c-card">
          <GameTools><a href="/world">Return to world</a></GameTools>
          <h1>Exercise archive</h1>
          <p>{status}</p>
          <div className="c-row">
            <button onClick={() => set("map")}>Workshops</button>
            <button
              onClick={() => {
                select(-1);
                set("hunt");
              }}
            >
              District & road drills
            </button>
          </div>
          {mode === "map" ? (
            <RouteMap
              zone={zone}
              section={section}
              earned={earned}
              travel={travel}
            />
          ) : mode === "order" ? (
            <>
              <Experiment key={d.id} id={d.id} />
              <Workshop
                key={zone + "-" + section}
                zone={zone}
                section={section}
                files={files}
                earned={earned}
                win={win}
                travel={travel}
                lesson={docs + lessons[d.tasks[0].lesson]}
              />
            </>
          ) : t ? (
            <Challenge
              key={t.mark}
              language={t.language}
              task={t.task}
              lesson={docs + lessons[t.task.lesson]}
              leave={() => select(-1)}
              win={() => {
                win(t.mark);
                select(-1);
              }}
            />
          ) : (
            <>
              <select
                className="my-5 bg-slate-900 p-2"
                aria-label="District"
                value={zone}
                onChange={(e) => area(Number(e.target.value))}
              >
                {districts.map((item, i) => (
                  <option value={i} key={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              {trials.map((item, i) => (
                <button
                  className="block py-2 text-left"
                  key={item.mark}
                  onClick={() => select(i)}
                >
                  {earned.includes(item.mark) ? "✓ " : ""}
                  {i < 3 ? "District" : "Road"} · {item.task.prompt}
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
