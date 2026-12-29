"use client";
import { useEffect, useState, type ReactNode } from "react";
import { PinButton, Pinned, Pins, useLibraryPins } from "./Pins";
import { compareLabels, byTitle, noteLabel } from "@/lib/library-items";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import {
  BookOpen,
  Bookmark,
  ChevronRight,
  Clock3,
  Compass,
  FileText,
  Folder,
  FolderOpen,
  LibraryBig,
  Moon,
  PanelLeft,
  Search,
  Sun,
  Type,
  Expand,
  Shrink,
  Feather,
  ArrowUpRight,
} from "lucide-react";

type Note = {
  description?: string;
  definitions?: Record<string, { title: string; description: string }>;
  id: string;
  title: string;
  topicId: string;
  docsUrl: string;
};
type Topic = {
  id: string;
  title: string;
  docsUrl: string;
  lessonCount: number;
  interviewCount?: number;
};
const play = process.env.NEXT_PUBLIC_GAME_URL || "http://localhost:3001";
const read = (key: string): string[] => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
};
export function Library({
  topics,
  children,
}: {
  topics: Topic[];
  children: ReactNode;
}) {
  const path = usePathname();
  const interviews = path.startsWith("/interviews");
  const shelf = path === "/" || interviews;
  const { resolvedTheme, setTheme } = useTheme();
  const { setOpenSearch } = useSearchContext();
  const [notes, setNotes] = useState<Note[]>([]);
  const [saved, setSaved] = useState<string[]>([]),
    [recent, setRecent] = useState<string[]>([]);
  const [folder, setFolder] = useState(""),
    [mobile, setMobile] = useState(false),
    [focus, setFocus] = useState(false);
  const pins = useLibraryPins(topics, notes, () => {
    setFolder("sources");
    setFocus(false);
    setMobile(matchMedia("(max-width: 880px)").matches);
    requestAnimationFrame(() => document.getElementById("sources-folder")?.focus());
  });
  const [size, setSize] = useState(17),
    [options, setOptions] = useState(false);
  const [section, setSection] = useState(""),
    [outline, setOutline] = useState<{ id: string; label: string }[]>([]);
  const [peek, setPeek] = useState<{ note: Note; x: number; y: number } | null>(
    null,
  );
  useEffect(() => {
    const links = new Map(notes.map((n) => [decodeURIComponent(n.docsUrl), n]));
    let timer: ReturnType<typeof setTimeout>;
    function hide() {
      clearTimeout(timer);
      setPeek(null);
    }
    function show(e: MouseEvent | FocusEvent) {
      const a = (e.target as Element).closest<HTMLAnchorElement>("article a");
      if (
        !a ||
        a.hasAttribute("data-preview") || // LinkPreview owns these links.
        a.closest(".lesson-nav") ||
        a.origin !== location.origin ||
        a.pathname === location.pathname
      )
        return;
      const linked = links.get(decodeURIComponent(a.pathname));
      if (!linked) return;
      const definition = linked.definitions?.[a.hash.slice(1)];
      const r = a.getBoundingClientRect();
      clearTimeout(timer);
      timer = setTimeout(
        () =>
          setPeek({
            note: definition ? { ...linked, ...definition } : linked,
            x: Math.max(12, Math.min(innerWidth - 345, r.left)),
            y:
              r.bottom + 195 < innerHeight
                ? r.bottom + 8
                : Math.max(8, r.top - 185),
          }),
        350,
      );
    }
    document.addEventListener("focusin", show);
    document.addEventListener("focusout", hide);
    document.addEventListener("mouseover", show);
    document.addEventListener("mouseout", hide);
    window.addEventListener("scroll", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("focusin", show);
      document.removeEventListener("focusout", hide);
      document.removeEventListener("mouseover", show);
      document.removeEventListener("mouseout", hide);
      window.removeEventListener("scroll", hide);
    };
  }, [notes]);
  const [progress, setProgress] = useState(0);
  const note = notes.find(
    (n) =>
      decodeURIComponent(n.docsUrl) ===
      decodeURIComponent(path).replace(/\.html$/, ""),
  );
  const topic = topics.find((t) => t.id === note?.topicId);
  useEffect(() => {
    setSaved(read("bp-stars"));
    setRecent(read("bp-history"));
    try { setSize(Number(localStorage.getItem("bp-size")) || 17); } catch { /* Use default size. */ }
    fetch("/api/library")
      .then((r) => r.json())
      .then(setNotes)
      .catch(() => {});
  }, []);
  useEffect(() => {
    setMobile(false);
    setOptions(false);
    setFolder(note?.topicId || "");
    if (note) {
      const ids = [
        note.id,
        ...read("bp-history").filter((x) => x !== note.id),
      ].slice(0, 12);
      setRecent(ids);
      try { localStorage.setItem("bp-history", JSON.stringify(ids)); } catch { /* Session only. */ }
    }
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>("article h2[id]"),
    );
    setOutline(
      headings.map((h) => ({
        id: h.id,
        label: h.innerText.replace("Copy Anchor Link", ""),
      })),
    );
    function update() {
      setProgress(
        scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight),
      );
      setSection(
        headings.filter((h) => h.getBoundingClientRect().top < 150).at(-1)
          ?.id || "",
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [note, path]);
  useEffect(() => {
    document
      .querySelector(".tree [aria-current]")
      ?.scrollIntoView({ block: "nearest" });
  }, [note, folder]);
  function star() {
    if (!note) return;
    const next = saved.includes(note.id)
      ? saved.filter((id) => id !== note.id)
      : [note.id, ...saved];
    setSaved(next);
    localStorage.setItem("bp-stars", JSON.stringify(next));
  }
  function pinId(item: Note) {
    const owner = topics.find(t => t.id === item.topicId);
    return item.docsUrl === owner?.docsUrl ? "topic:" + owner.id : item.id;
  }
  function list(ids: string[], sorted = false) {
    const items = ids.flatMap(id => notes.find(n => n.id === id) ?? []);
    if (sorted) items.sort(byTitle);
    return items.map(item => (
      <div className="pin-row" key={item.id}>
        <a href={item.docsUrl}>
          <FileText size={15} />
          <span>{item.title}</span>
        </a>
        <PinButton id={pinId(item)} title={item.title} />
      </div>
    ));
  }
  return (
    <div
      className={
        "library " + (focus ? "focused " : "") + (mobile ? "opened" : "")
      }
      style={{ "--reading": size + "px" } as React.CSSProperties}
    >
      <Pins.Provider value={pins}>
      {peek && (
        <div className="peek" style={{ left: peek.x, top: peek.y }}>
          <b>{peek.note.title}</b>
          <p>{peek.note.description || "Source note"}</p>
        </div>
      )}
      {mobile && (
        <button
          className="veil"
          aria-label="Dismiss explorer"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className="explorer">
        <a href="/" className="wordmark">
          <Feather size={23} />
          Break Point
        </a>
        <button className="quick" onClick={() => setOpenSearch(true)}>
          <Search size={16} /> Search notes <kbd>⌘ K</kbd>
        </button>
        <div className="tree">
          <a href="/" className={path === "/" ? "selected" : ""}>
            <LibraryBig size={16} />
            Library
          </a>
          <a href="/interviews" className={interviews ? "selected" : ""}>
            <Folder size={16} /> Interviews
          </a>
          <Pinned />
          <details>
            <summary>
              <Bookmark size={16} />
              Bookmarks <small>{saved.length}</small>
            </summary>
            {saved.length ? (
              list(saved, true)
            ) : (
              <p>Bookmark a note to keep it here.</p>
            )}
          </details>
          <details>
            <summary>
              <Clock3 size={16} />
              Recent
            </summary>
            {recent.length ? list(recent) : <p>Open a lesson to start.</p>}
          </details>
          <h4>Topics</h4>
          {[...topics].sort(byTitle).map((t) => (
            <div key={t.id}>
              <div className="pin-row">
                <button
                  id={t.id === "sources" ? "sources-folder" : undefined}
                  aria-expanded={folder === t.id}
                  onClick={() => setFolder(folder === t.id ? "" : t.id)}
                >
                  {folder === t.id ? (
                    <FolderOpen size={16} />
                  ) : (
                    <Folder size={16} />
                  )}
                  <span>{t.title}</span>
                  <ChevronRight size={13} />
                </button>
                <PinButton id={"topic:" + t.id} title={t.title} />
              </div>
              {folder === t.id && (
                <div className="files">
                  {notes
                    .filter((n) => n.topicId === t.id)
                    .sort((a, b) => compareLabels(noteLabel(a, t), noteLabel(b, t)))
                    .map((n) => (
                      <div className="pin-row" key={n.id}>
                        <a href={n.docsUrl} aria-current={note?.id === n.id ? "page" : undefined}>
                          <span className={n.docsUrl.startsWith("/80-20/") ? "essentials-label" : undefined}>{noteLabel(n, t)}</span>
                        </a>
                        <PinButton id={pinId(n)} title={n.title} />
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <a className="portal" href={play}>
          <Compass size={17} />
          Open Play <ArrowUpRight size={15} />
        </a>
      </aside>
      <div className="desk">
        <header className="toolbar">
          <button
            aria-label="Toggle explorer"
            onClick={() =>
              matchMedia("(max-width: 880px)").matches
                ? setMobile(!mobile)
                : setFocus(!focus)
            }
          >
            <PanelLeft size={18} />
          </button>
          <a href="/">Library</a>
          {topic && (
            <>
              <ChevronRight size={13} />
              <a href={topic.docsUrl || "/"}>{topic.title}</a>
            </>
          )}
          <div className="tools">
            <button title="Search notes" onClick={() => setOpenSearch(true)}>
              <Search size={17} />
            </button>
            {note && (
              <>
                <PinButton id={pinId(note)} title={note.title} />
                <button
                  title="Bookmark"
                  aria-pressed={saved.includes(note.id)}
                  onClick={star}
                >
                  <Bookmark
                    size={17}
                    fill={saved.includes(note.id) ? "currentColor" : "none"}
                  />
                </button>
                <button
                  title="Reading size"
                  onClick={() => setOptions(!options)}
                >
                  <Type size={17} />
                </button>
                <button
                  className="focus-toggle"
                  title="Focus mode"
                  onClick={() => setFocus(!focus)}
                >
                  {focus ? <Shrink size={17} /> : <Expand size={17} />}
                </button>
              </>
            )}
            <button
              title="Switch theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <Moon className="dark:hidden" size={17} />
              <Sun className="hidden dark:block" size={17} />
            </button>
            {options && (
              <div className="sizes">
                {[15, 17, 19, 21].map((v) => (
                  <button
                    aria-pressed={v === size}
                    onClick={() => {
                      setSize(v);
                      localStorage.setItem("bp-size", String(v));
                      setOptions(false);
                    }}
                    key={v}
                  >
                    {v}px
                  </button>
                ))}
              </div>
            )}
          </div>
          <i style={{ transform: "scaleX(" + progress + ")" }} />
        </header>
        <div className={shelf ? "shelf" : "reading"}>
          {pins.temporary && <p className="pin-warning" role="status">Pins are unavailable in browser storage. Changes will last only on this page.</p>}
          {path === "/" && recent.length > 0 && (
            <div className="resume">
              <BookOpen size={16} />
              Continue reading {list(recent.slice(0, 1))}
            </div>
          )}
          {children}
          {!shelf && (
            <aside className="contents-rail">
              {outline.length > 0 && <h4>On this page</h4>}
              {outline.map((h) => (
                <a
                  key={h.id}
                  href={"#" + h.id}
                  aria-current={h.id === section ? "location" : undefined}
                >
                  {h.label}
                </a>
              ))}
            </aside>
          )}
        </div>
      </div>
      </Pins.Provider>
    </div>
  );
}
