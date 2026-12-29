"use client";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ArrowRight,
  ArrowLeft,
  Shield,
  X,
  Zap,
} from "lucide-react";
import { Scroll } from "./Scroll";
import { route, scrolls } from "./guide";
import { docs } from "../lib/world";
import { atlas } from "./atlas";
import {
  cache,
  patrolSites,
  distance,
  nearest,
  type Point,
} from "./navigation";
import type { State } from "./scene";
import type { Core } from "./drone";
import {
  defense,
  defenses,
  readsFeint,
  hunts,
  locks,
  parts,
  scan,
  seal,
  start,
  strike,
  type Weapon,
  type Shot,
} from "./hunts";
import { execute, template } from "./forge";

type Screen = "journal" | "scroll" | "forge" | "scout" | "battle" | "victory";
const defaultNames = ["Tin skipper", "Lantern wasp", "Cable mite"];
export function HuntPanel({
  state: s,
  initialIsland,
  initialScout,
  core,
  lessons,
  close,
  earn,
  store,
  track,
}: {
  state: State;
  initialIsland: string;
  initialScout?: number;
  core: Core;
  lessons: string[];
  close: () => void;
  earn: (mark: string) => void;
  store: () => void;
  track: (p: Point) => void;
}) {
  const p = s.profile,
    local = nearest(p);
  const [slot, select] = useState(() =>
    Math.max(
      0,
      hunts.findIndex((h) => h.island === initialIsland),
    ),
  );
  const h = hunts[slot],
    island = atlas.find((i) => i.id === h.island)!,
    near = !s.ride && distance(island, p) < 13;
  const [screen, show] = useState<Screen>(
      initialScout === undefined ? "journal" : "scout",
    ),
    [scout, pick] = useState(initialScout ?? 0),
    [draft, edit] = useState(""),
    [note, tell] = useState(""),
    [busy, wait] = useState(false),
    [result, answer] = useState<boolean | null>(null);
  const [battle, setBattle] = useState(() => start(h, s.earned));
  const [impact, flash] = useState(0),
    [shots, setShots] = useState(0);
  const active = useRef<AbortController | null>(null);
  const panel = useRef<HTMLElement>(null);
  const has = (key: string) => s.earned.includes(seal(h, key));
  const missing = locks(h, s.earned);
  const names = h.region?.patrol ?? defaultNames;
  const completed = hunts.filter((item) =>
    s.earned.includes(seal(item, "relic")),
  ).length;
  const nextHunt = hunts.findIndex(
    (item, i) => i !== slot && !s.earned.includes(seal(item, "relic")),
  );
  const plan = route(slot, s.earned, near);
  const boss = h.name.split(",")[0];
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const collect = () => {
    if (!has("scroll")) earn(seal(h, "scroll"));
  };
  function patrol(i: number) {
    pick(i);
    go("scout");
  }
  const action = (() => {
    switch (plan.next) {
      case "scroll":
        return {
          label: "Read " + h.weapon + " scroll",
          description:
            "Start with the scroll. It teaches the skill that counters " +
            boss +
            " and opens the weapon editor.",
          run: () => go("scroll"),
        };
      case "travel":
        return {
          label: "Track " + island.name,
          description:
            "Fight at the station in " +
            island.name +
            ". Follow the compass, then reopen Hunts when you reach the tower.",
          run: () => track(island),
        };
      case "relic":
        return {
          label: "Hunt " + hunts[plan.prior].name.split(",")[0],
          description:
            "Open the vault with three relics. You still need the " +
            hunts[plan.prior].relic +
            ".",
          run: () => change(plan.prior),
        };
      case "amber":
        return {
          label: "Find amber",
          description:
            "Vesper’s gate needs amber. Follow the compass to the gold crystal, collect it and return to this station.",
          run: () => track(cache(local)),
        };
      case "scout":
        return {
          label: "Challenge " + names[plan.scout],
          description:
            "Answer " +
            (plan.needed - plan.collected === 2
              ? "two scout questions"
              : "one scout question") +
            " to open the arena. Each part adds 2 damage to your first hit.",
          run: () => patrol(plan.scout),
        };
      case "battle":
        return {
          label: "Enter arena",
          description:
            "The arena is open. Reduce " +
            boss +
            " to zero health, then solve the final question to claim the " +
            h.relic +
            ".",
          run: fight,
        };
      case "won":
        return {
          label: near ? "Rematch" : "Track " + island.name,
          description:
            "You earned the " +
            h.relic +
            ". You can replay the fight or choose another hunt.",
          run: () => (near ? fight() : track(island)),
        };
    }
  })();
  const defenseId = defense(core, h, battle);
  const fighting = screen === "battle" || screen === "scout";
  useEffect(() => {
    if (!fighting) return;
    s.duel = {
      model: screen === "scout" ? "moth" : h.id,
      guard: screen === "scout" ? 0 : defenseId,
      impact,
      shots: screen === "scout" ? 1 : shots,
      dead: screen === "scout" ? !!result : battle.life === 0,
    };
    return () => {
      s.duel = undefined;
    };
  }, [s, fighting, screen, h, defenseId, impact, shots, result, battle.life]);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [screen, slot, scout, battle.life === 0]);
  function go(page: Screen) {
    active.current?.abort();
    active.current = null;
    wait(false);
    show(page);
    tell("");
    answer(null);
    flash(0);
  }
  function weapon(i: number): Weapon | undefined {
    const w = hunts[i];
    if (!s.earned.includes(seal(w, "weapon"))) return;
    return p.weapons?.[w.id] ?? { source: template(i, true), label: w.weapon };
  }
  function change(index: number) {
    select(index);
    go("journal");
  }
  function forge() {
    edit(drafts[h.id] ?? weapon(slot)?.source ?? template(slot));
    go("forge");
  }
  function fight() {
    setBattle(start(h, s.earned));
    go("battle");
  }
  function move(action: "feint" | "guard" | "bolt" | Shot) {
    const next = strike(core, h, battle, action);
    setShots(
      typeof action === "object"
        ? action.hits.length
        : action === "bolt"
          ? 1
          : 0,
    );
    setBattle(next);
    answer(null);
    flash(performance.now());
    tell(
      typeof action === "string"
        ? ""
        : action.hits.join(" + ") + " · " + action.style,
    );
  }
  async function program(i: number, build: boolean) {
    if (active.current) return;
    const source = build ? draft : weapon(i)!.source;
    const controller = new AbortController();
    active.current = controller;
    wait(true);
    tell("Running locally…");
    try {
      const rows = await execute(
        i,
        source,
        build ? hunts[i].cases.map(([input]) => input) : [scan(battle, i)],
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const shot = rows[0];
      if (build) {
        setDrafts({ ...drafts, [h.id]: source });
        p.weapons = { ...p.weapons, [h.id]: { source, label: shot.label } };
        store();
        earn(seal(h, "weapon"));
        go("journal");
        tell("Equipped " + shot.label + " · " + rows.length + " tests passed");
      } else move(shot);
    } catch (e) {
      if (!controller.signal.aborted)
        tell(
          draft.includes("___") && build
            ? "Replace every ___ before testing. Open the hint below the editor if you need help."
            : (e as Error).message,
        );
    } finally {
      if (active.current === controller) {
        active.current = null;
        wait(false);
      }
    }
  }
  const question = screen === "scout" ? h.scouts[scout] : h.finale;
  function choose(index: number) {
    const right = index === question[2];
    answer(right);
    flash(performance.now());
    if (screen === "scout") {
      if (right) earn(seal(h, parts[scout]));
    } else if (right) {
      earn(seal(h, "relic"));
      go("victory");
    } else {
      setBattle({
        ...battle,
        last: -1,
        before: -1,
        life: Math.ceil(battle.max / 4),
        hp: Math.max(0, battle.hp - 4),
        log: "The core rebooted at 25%. You took 4 damage.",
      });
      tell(question[3]);
    }
  }
  const equippedSlots = [
    slot,
    ...hunts.map((_, i) => i).filter((i) => i !== slot),
  ].filter((i) => !!weapon(i));
  const counters = equippedSlots.filter((i) => i !== battle.resisted);
  const counter = counters.find(
    (i) => (hunts[i].region?.counter ?? i) === defenseId - 2,
  );
  function fireButton(i: number) {
    const equipped = weapon(i)!;
    return (
      <button
        key={hunts[i].id}
        className="weapon"
        disabled={busy}
        onClick={() => program(i, false)}
      >
        <Zap />
        {equipped.label} · {JSON.stringify(scan(battle, i))}
      </button>
    );
  }
  const preferred = counter ?? counters[0] ?? equippedSlots[0];
  const lesson = (
    <details className="dl-lessons">
      <summary>Related lessons</summary>
      {h.region && (
        <a
          className="hunt-lesson"
          target="_blank"
          rel="noreferrer"
          href={docs + lessons[hunts.length + 1 + slot]}
        >
          <BookOpen />
          {h.region.title} ↗
        </a>
      )}
      <a
        className="hunt-lesson"
        href={docs + lessons[slot]}
        target="_blank"
        rel="noreferrer"
      >
        <BookOpen size={16} />
        {[
          "Filtering a list",
          "Choosing array methods",
          "Remembering values with a Set",
          "Keeping zero with ??",
        ][slot] ??
          (h.lesson === "array-method-selection"
            ? "Choosing array methods"
            : h.lesson === "collections-and-immutability"
              ? "Working with collections"
              : "JavaScript operators")}{" "}
        ↗
      </a>
      <div className="hunt-basics">
        {["Loop", "Array", "Condition", "Return value"].map((word) => (
          <a
            key={word}
            target="_blank"
            rel="noreferrer"
            href={
              docs +
              lessons[hunts.length] +
              "#" +
              word.toLowerCase().replace(" ", "-")
            }
          >
            {word} ↗
          </a>
        ))}
      </div>
    </details>
  );
  const back = <button onClick={() => go("journal")}>Back to hunts</button>;
  return (
    <div className={"dl-overlay hunt " + (fighting ? "dueling" : "")}>
      <section
        className="dl-card"
        ref={panel}
        role="dialog"
        aria-label="Boss hunts"
      >
        <div className="dl-bar">
          {screen === "journal" ? (
            <span>Boss hunts</span>
          ) : (
            <button className="link" onClick={() => go("journal")}>
              <ArrowLeft />
              {boss}
            </button>
          )}
          <span>
            {screen === "scroll" ? h.weapon + " scroll" : island.name}
          </span>
          <button aria-label="Close hunts" onClick={close}>
            <X />
          </button>
        </div>
        {screen === "journal" && (
          <>
            <label className="hunt-picker">
              Choose a hunt · {completed} of {hunts.length} relics
              <select
                aria-label="Choose a hunt"
                value={slot}
                onChange={(e) => change(Number(e.target.value))}
              >
                {atlas.map((region) => {
                  const i = hunts.findIndex(
                      (item) => item.island === region.id,
                    ),
                    item = hunts[i];
                  return (
                    <option key={item.id} value={i}>
                      {region.name} · {item.name.split(",")[0]}
                      {region === local ? " (here)" : ""}
                      {s.earned.includes(seal(item, "relic")) ? " ✓" : ""}
                    </option>
                  );
                })}
              </select>
            </label>
            <h2>{h.name}</h2>
            <p>{scrolls[slot].intro}</p>
            {h.region && (
              <small>
                {h.region.title} · {h.weapon} gains 4 damage here
              </small>
            )}
            {note && (
              <p className="dl-good" role="status">
                {note}
              </p>
            )}
            <div className="dl-next">
              <h3>
                {plan.next === "won" ? "Hunt complete" : "What to do next"}
              </h3>
              <p>{action.description}</p>
              <button
                className="sun"
                disabled={
                  !!s.ride && ["travel", "won", "amber"].includes(plan.next)
                }
                onClick={action.run}
              >
                {action.label}
                <ArrowRight />
              </button>
              {s.ride && (
                <p>Wait for your train to arrive to track a destination.</p>
              )}
            </div>
            <h3>Hunt progress</h3>
            <div className="dl-checklist">
              <button onClick={() => go("scroll")}>
                <BookOpen />
                {h.weapon} scroll
                <span>{has("scroll") ? "Collected" : "Unread"}</span>
              </button>
              <button disabled={!has("scroll")} onClick={forge}>
                <Zap />
                {has("weapon")
                  ? "Edit " + weapon(slot)?.label
                  : "Forge " + h.weapon}
                <span>
                  {!has("scroll")
                    ? "Read scroll first"
                    : has("weapon")
                      ? "Equipped"
                      : "Optional"}
                </span>
              </button>
              <details>
                <summary>
                  Scout parts <span>{plan.collected} of 3</span>
                </summary>
                <p>
                  {near
                    ? "Pick a scout to earn its part. Each unique part gives you one spark for this fight."
                    : "Travel to " +
                      island.name +
                      " station to meet these scouts."}
                </p>
                <p>
                  Or follow a scout in the field and approach it to answer its
                  question.
                </p>
                {parts.map((part, i) => (
                  <div key={part} className="patrol-row">
                    <button disabled={!near} onClick={() => patrol(i)}>
                      {names[i]}
                      <span>
                        {has(part) && <Check />}
                        {part}
                      </span>
                    </button>
                    {!has(part) && (
                      <button
                        disabled={!!s.ride}
                        aria-label={"Track " + names[i]}
                        onClick={() => track(patrolSites(island)[i])}
                      >
                        Track
                      </button>
                    )}
                  </div>
                ))}
              </details>
              <details>
                <summary>
                  {h.relic}
                  <span>
                    {has("relic")
                      ? "Recovered"
                      : missing.length
                        ? "Locked"
                        : "Arena open"}
                  </span>
                </summary>
                <p>
                  Defeat {boss} to claim this relic. You can use the starter
                  bolt or code a stronger weapon.
                </p>
                {missing.map((m) => (
                  <div key={m} className="dl-line">
                    {m}
                  </div>
                ))}
              </details>
            </div>
          </>
        )}
        {screen === "scroll" && (
          <Scroll
            slot={slot}
            lesson={lesson}
            collected={has("scroll")}
            onContinue={() => {
              collect();
              forge();
            }}
            onBack={() => {
              collect();
              go("journal");
            }}
          />
        )}
        {screen === "forge" && (
          <>
            <h2>Forge {h.weapon}</h2>
            <p>{scrolls[slot].task}</p>
            <code>
              {JSON.stringify(h.cases[2][0])} → {JSON.stringify(h.cases[2][1])}
            </code>
            <h3>Complete the code</h3>
            <p>
              Replace each <code>___</code> in <code>solve</code>. Leave{" "}
              <code>button</code> as it is for your first test.
            </p>
            <textarea
              value={draft}
              maxLength={5000}
              onChange={(e) => {
                edit(e.target.value);
                setDrafts({ ...drafts, [h.id]: e.target.value });
                tell("");
              }}
              aria-label="Weapon code"
              autoCapitalize="off"
              spellCheck={false}
            />
            <details>
              <summary>Show a hint</summary>
              <p>{scrolls[slot].hint}</p>
            </details>
            {note && <p role="status">{note}</p>}
            <button
              disabled={busy}
              className="sun"
              onClick={() => program(slot, true)}
            >
              Test & equip
            </button>
            <button
              disabled={busy}
              onClick={() => {
                edit(template(slot));
                setDrafts({ ...drafts, [h.id]: template(slot) });
                tell("");
              }}
            >
              Reset
            </button>
            {back}
            <details>
              <summary>Test cases and scroll</summary>
              <p>{h.scroll}</p>
              <pre>{h.example}</pre>
              <div className="hunt-fixtures">
                {h.cases.map(([input, want]) => (
                  <code key={JSON.stringify(input)}>
                    {JSON.stringify(input)} → {JSON.stringify(want)}
                  </code>
                ))}
              </div>
            </details>
            <details>
              <summary>Customize the attack button</summary>
              <p>
                Name your attack in button. Choose <code>burst</code> for +3
                damage, <code>ward</code> to block 3, or <code>drain</code> to
                heal 2 on a hit. The game runs button on each shot.
              </p>

              <p>
                Replace your button function with this one. values[0] reads the
                first signal. With [4, 2] the first signal is 4, so you block 3
                damage. With [1, 4] the first signal is 1 and you heal 2 on a
                hit. Keep the same name for both modes.
              </p>
              <pre>
                {
                  'function button(values) {\n  if (values[0] > 2) return ["Nova", "ward"];\n  return ["Nova", "drain"];\n}'
                }
              </pre>
            </details>
            <details>
              <summary>Worked build</summary>
              <pre>{template(slot, true)}</pre>
              <button
                disabled={busy}
                onClick={() => edit(template(slot, true))}
              >
                Load example
              </button>
            </details>
            {lesson}
            <p>
              Code stays on this device. Synced unlocks use the example on other
              devices.
            </p>
          </>
        )}
        {screen === "battle" && battle.life > 0 && (
          <>
            <h2>{h.name.split(",")[0]}</h2>
            <div className="hunt-hp">
              <label>
                Boss {battle.life}/{battle.max}
                <progress value={battle.life} max={battle.max} />
              </label>
              <label>
                You {battle.hp}/24
                <progress value={battle.hp} max={24} />
              </label>
            </div>
            <p role="status">
              {battle.log} {note}
            </p>
            {battle.hp > 0 ? (
              <>
                <div className="hunt-intent">
                  <Shield />
                  {defenses[defenseId].split(" · ")[0]} ·{" "}
                  {defenseId === 0
                    ? "Attack now for double damage."
                    : defenseId === 5
                      ? counter === undefined
                        ? "Guard against the charged blow."
                        : "Guard or fire " +
                          weapon(counter)?.label +
                          " to interrupt."
                      : defenseId === 1
                        ? readsFeint(battle)
                          ? "Guard until you can feint again."
                          : "Feint to avoid a parry. Then attack."
                        : counter !== undefined
                          ? "Fire " +
                            weapon(counter)?.label +
                            " to counter this defense."
                          : readsFeint(battle)
                            ? "Guard until the boss forgets your feint."
                            : "Feint, then fire your bolt at the exposed boss."}
                </div>
                <p>
                  Turn {battle.turn + 1} · {battle.boost}{" "}
                  {battle.boost === 1 ? "spark" : "sparks"} ·{" "}
                  {defenseId === 5 ? "10" : "3"} incoming
                </p>
                {battle.resisted >= 0 && (
                  <p>
                    Adapted to {hunts[battle.resisted].weapon} · switch weapons
                    or deal one-third damage.
                  </p>
                )}
                {readsFeint(battle) && (
                  <p className="dl-good">
                    They remember your feint. Use two other moves before
                    feinting again or take 6 damage.
                  </p>
                )}
                <div className="hunt-parts">
                  <button disabled={busy} onClick={() => move("bolt")}>
                    Bolt · 5
                  </button>
                  <button disabled={busy} onClick={() => move("feint")}>
                    {readsFeint(battle) ? "Feint · read" : "Feint"}
                  </button>
                  <button disabled={busy} onClick={() => move("guard")}>
                    Guard
                  </button>
                </div>
                {preferred !== undefined && fireButton(preferred)}
                {equippedSlots.length > 1 && (
                  <details>
                    <summary>
                      Other weapons ({equippedSlots.length - 1})
                    </summary>
                    {equippedSlots
                      .filter((i) => i !== preferred)
                      .map(fireButton)}
                  </details>
                )}
                <details>
                  <summary>How to counter</summary>
                  {h.region && (
                    <p>
                      {h.region.tactic} A successful feint still exposes the
                      boss.
                    </p>
                  )}
                  <p>
                    Feint costs 1 health and exposes the boss for double damage
                    next turn. Guard blocks the blow and stores a spark.
                    Repeating attacks invites a parry. A parry reflects 3 extra
                    damage. A siphon restores 4 boss health. Weapon buttons show
                    live readings. After Bellwater, bosses shed their shell at
                    half health and resist the weapon that broke it.
                  </p>
                  {lesson}
                </details>
                <button onClick={() => go("journal")}>Retreat</button>
              </>
            ) : (
              <>
                <h3>Courier down</h3>
                <button className="sun" onClick={fight}>
                  Retry fight
                </button>
                {back}
              </>
            )}
          </>
        )}
        {(screen === "scout" || (screen === "battle" && !battle.life)) && (
          <>
            <h2>{screen === "scout" ? names[scout] : "Break the core"}</h2>
            <p>
              {screen === "scout"
                ? "Choose an answer to earn the " +
                  parts[scout] +
                  ". Wrong guesses are free."
                : "Choose the correct answer to finish the boss. A miss restores a quarter of its health and costs you 4."}
            </p>
            <h3>{question[0]}</h3>
            {question[1].map((value, i) => (
              <button key={value} disabled={!!result} onClick={() => choose(i)}>
                {value}
              </button>
            ))}
            {result !== null && (
              <p role="status">
                {result
                  ? "Scout down · " + parts[scout] + " recovered. "
                  : "Try again. "}
                {question[3]}
              </p>
            )}
            {result ? (
              <button className="sun" onClick={() => go("journal")}>
                Continue hunt <ArrowRight />
              </button>
            ) : (
              back
            )}
            {lesson}
          </>
        )}
        {screen === "victory" && (
          <>
            <h2>{h.relic} recovered</h2>
            <p>{h.finale[3]}</p>
            <p>
              {h.region?.ending ??
                (slot === 3
                  ? "The clock releases the missing minute. Four shrines are quiet."
                  : "This relic opens one of the three locks at Tomorrow Station.")}
            </p>
            <p>
              {completed} of {hunts.length} relics recovered
            </p>
            {nextHunt >= 0 && (
              <button
                className="sun"
                onClick={() =>
                  change(
                    slot < 3 &&
                      !s.earned.includes(seal(hunts[slot + 1], "relic"))
                      ? slot + 1
                      : nextHunt,
                  )
                }
              >
                Next hunt
              </button>
            )}
            {back}
          </>
        )}
      </section>
    </div>
  );
}
