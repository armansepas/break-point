export type History = { misses: number; lastMiss: number; lastPass: number };
export type Entry = History & { id: string };

export function updateHistory(before: History | undefined, correct: boolean, at: number) {
  if (!before && correct) return;
  return {
    misses: (before?.misses ?? 0) + Number(!correct),
    lastMiss: correct ? before!.lastMiss : at,
    lastPass: correct ? at : before?.lastPass ?? 0,
  };
}

export function recovered(entry: History) {
  return entry.lastPass > entry.lastMiss;
}

const guestKey = "bp:mistakes:guest:v1";

export function readGuest(storage: Storage): Entry[] {
  const raw = storage.getItem(guestKey);
  if (raw === null) return [];
  const data = JSON.parse(raw);
  if (!Array.isArray(data) || !data.every(row =>
    typeof row?.id === "string" && Number.isSafeInteger(row.misses) && row.misses > 0 &&
    Number.isSafeInteger(row.lastMiss) && Number.isSafeInteger(row.lastPass)
  )) throw new Error("Unreadable guest notebook");
  return data;
}

export function recordGuest(id: string, correct: boolean, storage: Storage = localStorage) {
  const entries = readGuest(storage);
  const history = updateHistory(entries.find(row => row.id === id), correct, Date.now());
  if (history) storage.setItem(guestKey, JSON.stringify([
    {id, ...history}, ...entries.filter(row => row.id !== id),
  ]));
}

export function saveGrade(id: string, grade: {guest?: boolean; persisted: boolean; isCorrect: boolean}) {
  if (grade.persisted) return true;
  if (!grade.guest) return false;
  try {
    recordGuest(id, grade.isCorrect);
    return true;
  } catch {
    return false;
  }
}
