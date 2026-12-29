"use client";
import {GameTools} from "@/components/GameFrame";

import { useEffect, useState } from "react";
import { BookOpen, Download, Feather, RotateCcw } from "lucide-react";
import { PracticeSession } from "@/components/PracticeSession";
import type { PublicChallenge } from "@/lib/manifest";
import { readGuest, recovered, type Entry } from "@/lib/mistakes";
import { docs } from "@/lib/world";

type Page = Entry & { card: PublicChallenge };
type Book = { owner: string | null; entries: Page[] };
const filters = ["Needs practice", "Recovered", "All"] as const;

async function loadBook(): Promise<Book> {
  const response = await fetch("/api/mistakes", { cache: "no-store" });
  if (!response.ok) throw Error();
  const book = await response.json();
  if (book.owner === null) {
    const rows = readGuest(localStorage);
    if (!rows.length) return { owner: null, entries: [] };
    const guest = await fetch("/api/mistakes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rows.map(row => row.id)),
    });
    if (!guest.ok) throw Error();
    const { challenges }: { challenges: PublicChallenge[] } = await guest.json();
    const cards = new Map(challenges.map(card => [card.id, card]));
    book.entries = rows.flatMap(row => {
      const card = cards.get(row.id);
      return card ? [{ ...row, card }] : [];
    });
  }
  book.entries.sort((a: Page, b: Page) => b.lastMiss - a.lastMiss);
  return book;
}

function noteKey(owner: string | null, id: string) {
  return "bp:reflection:v1:" + JSON.stringify([owner, id]);
}

function exportBook(entries: Page[], notes: Record<string, string>) {
  const markdown = entries.map(({ id, card, misses, lastMiss, lastPass }) => [
    "## " + (card.lessonTitle || card.topicId),
    card.setup,
    card.code && "~~~\n" + card.code + "\n~~~",
    card.prompt,
    card.options?.map(option => "- " + option).join("\n"),
    misses + " missed · " + new Date(lastMiss).toISOString().slice(0, 10) +
      (lastPass > lastMiss ? " · Recovered" : " · Needs practice"),
    card.docsUrl && "[Read lesson](" + docs + card.docsUrl + ")",
    notes[id],
  ].filter(Boolean).join("\n\n")).join("\n\n---\n\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["# Book of Mistakes\n\n", markdown], { type: "text/markdown" }));
  link.download = "Book of Mistakes.md";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export default function Mistakes() {
  const [book, setBook] = useState<Book>();
  const [failed, setFailed] = useState(false);
  const [checking, setChecking] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [unsaved, setUnsaved] = useState(false);
  const [filter, setFilter] = useState<typeof filters[number]>("All");
  const [query, setQuery] = useState("");
  const [retry, setRetry] = useState<PublicChallenge[]>();

  useEffect(() => {
    let active = true;
    loadBook().then(data => {
      if (!active) return;
      setBook(data);
      try {
        setNotes(Object.fromEntries(data.entries.map(({id}) =>
          [id, localStorage.getItem(noteKey(data.owner, id)) ?? ""]
        )));
      } catch {
        setUnsaved(true);
      }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!book) return;
    let check = 0;
    function hide() {
      check++;
      setChecking(true);
    }
    const verify = async () => {
      hide();
      if (document.hidden) return;
      const current = check;
      try {
        const response = await fetch("/api/me", { cache: "no-store" });
        if (!response.ok) throw Error();
        const session = await response.json();
        if (check !== current) return;
        if ((session.user?.id ?? null) !== book.owner) return window.location.reload();
        setChecking(false);
      } catch {
        if (current === check) setFailed(true);
      }
    };
    window.addEventListener("focus", verify);
    window.addEventListener("pageshow", verify);
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", verify);
    return () => {
      check++;
      window.removeEventListener("focus", verify);
      window.removeEventListener("pageshow", verify);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", verify);
    };
  }, [book]);

  if (failed) return <main className="wrap py-16" role="alert">
    Your notebook could not be loaded. <a href="/mistakes" className="underline">Try again</a>
  </main>;
  if (!book) return <main className="wrap py-16" role="status">Opening your notebook…</main>;
  if (retry) return <main hidden={checking} className="mx-auto max-w-5xl px-5 py-10">
    <GameTools><a href="/mistakes">Return to notebook</a></GameTools>
    <PracticeSession title="Second chances" expectedOwner={book.owner} challenges={retry}/>
  </main>;

  const pending = book.entries.filter(entry => !recovered(entry));
  const visible = book.entries.filter(entry => {
    if (filter !== "All" && recovered(entry) !== (filter === "Recovered")) return false;
    const { card, id } = entry;
    return [card.prompt, card.topicId, card.lessonTitle, notes[id]].join(" ")
      .toLowerCase().includes(query.trim().toLowerCase());
  });
  const button = "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:border-amber-200";
  return (
    <main hidden={checking} className="mx-auto max-w-4xl px-5 py-12">
      <GameTools><a href="/review">Daily review</a></GameTools>
      <div className="eyebrow"><Feather size={16}/> Personal journal</div>
      <h1 className="mt-4 text-5xl tracking-tight text-amber-50 sm:text-6xl" style={{fontFamily:"var(--serif)"}}>Book of Mistakes</h1>
      <p className="mt-3 text-sm leading-6 text-slate-400">
        Missed questions from practice, reviews and classic battles. A correct retry moves a question to Recovered.
        {book.owner ? " History follows your account. Notes stay on this device." : " Guest history and notes stay in this browser."}
      </p>
      {unsaved && <p className="mt-3 text-amber-200" role="alert">Device storage unavailable. Export your notes before leaving.</p>}
      {!book.entries.length ? (
        <section className="my-8 rounded-2xl border border-dashed border-slate-700 p-10 text-center">
          <BookOpen className="mx-auto mb-4 text-amber-200" size={32}/>
          <h2 className="text-xl">A fresh page</h2>
          <p className="my-4 text-slate-400">Miss a choice or rate a recall card Again or Hard to start a page here.</p>
          <a className={button} href="/review">Start daily review →</a>
        </section>
      ) : <>
        <div className="my-7 flex flex-wrap items-center gap-3">
          {pending.length > 0 && <button className={button + " bg-amber-200 text-slate-950"} onClick={() => setRetry(pending.slice(0, 10).map(e => e.card))}>
            <RotateCcw size={15}/> Retry latest {Math.min(10, pending.length)}
          </button>}
          <button className={button} onClick={() => exportBook(book.entries, notes)}><Download size={16}/> Export book (.md)</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 pb-5">
          {filters.map((name, i) => <button key={name} aria-pressed={filter === name}
            className="cursor-pointer rounded-lg px-3 py-2 text-sm text-slate-400 aria-pressed:bg-slate-800 aria-pressed:text-amber-100"
            onClick={() => setFilter(name)}>
            {name} · {[pending.length, book.entries.length - pending.length, book.entries.length][i]}
          </button>)}
          <input type="search" aria-label="Search notebook" placeholder="Search lessons or notes" value={query}
            onChange={e => setQuery(e.target.value)} className="min-w-0 grow rounded-lg border border-slate-700 px-3 py-2 text-sm"/>
        </div>
        {!visible.length && <p className="py-8 text-slate-400">No entries match this view.</p>}
        {visible.map(entry => {
          const { card, id, misses, lastMiss } = entry;
          return <article key={id} className="border-b border-slate-800 py-7">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className={recovered(entry) ? "text-emerald-300" : "text-amber-200"}>
                {recovered(entry) ? "Recovered" : "Needs practice"}
              </span>
              <span>Missed {misses}×</span>
              <span>Last miss · {new Date(lastMiss).toLocaleDateString()}</span>
              <span>{card.lessonTitle || card.topicId}</span>
            </div>
            {card.setup && <p className="mt-4 whitespace-pre-wrap text-slate-300">{card.setup}</p>}
            {card.code && <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm"><code>{card.code}</code></pre>}
            <h2 className="my-4 whitespace-pre-wrap text-lg leading-relaxed wrap-anywhere">{card.prompt}</h2>
            <details className="mb-4 text-sm text-slate-300">
              <summary className="cursor-pointer">Reflection {notes[id] ? "· View note" : "· Add note"}</summary>
              <textarea rows={3} aria-label="Reflection" placeholder="What fooled me? What will I check next time?"
                className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900 p-3"
                value={notes[id] ?? ""} onChange={event => {
                  const value = event.target.value;
                  setNotes(old => ({ ...old, [id]: value }));
                  try { localStorage.setItem(noteKey(book.owner, id), value); }
                  catch { setUnsaved(true); }
                }}/>
            </details>
            <div className="flex flex-wrap items-center gap-5">
              <button className={button} onClick={() => setRetry([card])}><RotateCcw size={15}/> Retry question</button>
              {card.docsUrl && <a className="text-sm text-amber-200" href={docs + card.docsUrl} target="_blank" rel="noreferrer">Read lesson ↗</a>}
            </div>
          </article>;
        })}
      </>}
    </main>
  );
}
