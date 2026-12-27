"use client";
import { useState, useEffect, useRef } from "react";
import { saveLocal, sync, type Save } from "./checkpoints";
export function useJournal(key: string, onReady: (value: Save) => void) {
  const onLoad = useRef(onReady);
  onLoad.current = onReady;
  const [save, setSave] = useState<Save | null>(null),
    [status, setStatus] = useState("Opening journal…");
  const request = useRef(0);
  function persist(value: Save) {
    const seq = ++request.current;
    let next = value,
      stored = true;
    try {
      next = saveLocal(value);
    } catch {
      stored = false;
    }
    setSave(next);
    if (!value.owner) {
      setStatus(
        stored ? "Guest · saved on device" : "Guest · storage unavailable",
      );
      return;
    }
    setStatus("Saving…");
    sync(next)
      .then(() => {
        if (request.current === seq) setStatus("Account · synced");
      })
      .catch(() => {
        if (request.current === seq)
          setStatus(
            stored ? "Saved locally · retry sync" : "Save failed · retry sync",
          );
      });
  }
  useEffect(() => {
    let active = true;

    fetch("/api/adventure", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data: Save = await r.json();
        if (!active) return;
        let value = data;
        try {
          value = saveLocal(data);
        } catch {}
        onLoad.current(value);
        persist(value);
      })
      .catch(() => {
        if (active) setStatus("Journal unavailable. Reload to retry.");
      });
    return () => {
      active = false;
    };
  }, [key]);
  return { save, status, persist };
}
