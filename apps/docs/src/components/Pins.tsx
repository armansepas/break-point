"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { FileText, Folder, Pin } from "lucide-react";
import { byTitle, readPins, togglePin } from "@/lib/library-items";

const key = "bp-library-pins-v1";
type Item = { id: string; title: string; docsUrl: string };
type Topic = Item & { interviewCount?: number };

export function useLibraryPins(
  topics: Topic[],
  notes: Item[],
  openSources: () => void,
) {
  const [ids, setIds] = useState<string[]>([]);
  const [temporary, setTemporary] = useState(false);

  useEffect(() => {
    function sync() {
      try {
        setIds(readPins(localStorage.getItem(key)));
        setTemporary(false);
      } catch {
        setTemporary(true);
      }
    }
    function changed(event: StorageEvent) {
      if (event.key === key || event.key === null) sync();
    }
    sync();
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);

  function toggle(id: string) {
    try {
      const next = togglePin(readPins(localStorage.getItem(key)), id);
      localStorage.setItem(key, JSON.stringify(next));
      setIds(next);
      setTemporary(false);
    } catch {
      setIds((current) => togglePin(current, id));
      setTemporary(true);
    }
  }

  // Resolve stored IDs against the current catalog, never a stored URL.
  const selected = new Set(ids);
  const items: Item[] = [];
  for (const topic of topics) {
    const id = "topic:" + topic.id;
    if (selected.has(id)) items.push({ ...topic, id });
    const interview = "interviews:" + topic.id;
    if (topic.interviewCount && selected.has(interview)) {
      items.push({
        id: interview,
        title: topic.title + " interviews",
        docsUrl: "/interviews/" + topic.id,
      });
    }
  }
  for (const note of notes) {
    if (selected.has(note.id)) items.push(note);
  }
  return {
    selected,
    items: items.sort(byTitle),
    toggle,
    temporary,
    openSources,
  };
}

export const Pins = createContext<ReturnType<typeof useLibraryPins> | null>(
  null,
);

export function PinButton({ id, title }: { id: string; title: string }) {
  const { selected, toggle } = useContext(Pins)!;
  const pinned = selected.has(id);
  const label = (pinned ? "Unpin " : "Pin ") + title;
  return (
    <button
      type="button"
      className="pin-toggle"
      title={label}
      aria-label={label}
      aria-pressed={pinned}
      onClick={() => toggle(id)}
    >
      <Pin size={15} fill={pinned ? "currentColor" : "none"} />
    </button>
  );
}

export function Pinned() {
  const { items, openSources } = useContext(Pins)!;
  if (!items.length) return null;
  return (
    <section className="pinned" aria-label="Pinned">
      <h4>Pinned</h4>
      <div className="pin-list">
        {items.map(({ id, title, docsUrl }) => (
          <div className="pin-row" key={id}>
            {docsUrl ? (
              <a href={docsUrl}>
                {id.startsWith("topic:") ? (
                  <Folder size={15} />
                ) : (
                  <FileText size={15} />
                )}
                <span>{title}</span>
              </a>
            ) : (
              <button onClick={openSources}>
                <Folder size={15} />
                {title}
              </button>
            )}
            <PinButton id={id} title={title} />
          </div>
        ))}
      </div>
    </section>
  );
}
