export const alphabetical = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
}).compare;

export function byTitle(a: { title: string }, b: { title: string }) {
  return alphabetical(a.title, b.title);
}

export function noteLabel(
  note: { title: string; docsUrl: string },
  topic: { title: string; docsUrl: string },
) {
  if (note.docsUrl === topic.docsUrl) return "Reading order";
  return note.title.startsWith(topic.title + " ")
    ? note.title.slice(topic.title.length + 1)
    : note.title;
}

export function readPins(raw: string | null): string[] {
  if (!raw) return [];
  const ids: unknown = JSON.parse(raw);
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    throw new Error("Invalid pin list");
  }
  return [...new Set<string>(ids)];
}

export function togglePin(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

const entryPoints = ["Overview", "Start Here", "Reading order", "80/20"];

function folderRank(label: string) {
  const index = entryPoints.indexOf(label);
  return index === -1 ? entryPoints.length : index;
}

export function compareLabels(a: string, b: string) {
  return folderRank(a) - folderRank(b) || alphabetical(a, b);
}
