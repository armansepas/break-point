// Interleave topics without changing the order of a published encounter.
export function mixedDeck<
  T extends { id: string; topicId: string; prompt: string },
>(cards: T[], offset: number, limit: number) {
  const topics = new Map<string, T[]>();
  for (const card of cards) {
    const group = topics.get(card.topicId) ?? [];
    group.push(card);
    topics.set(card.topicId, group);
  }
  const groups = [...topics.values()];
  const chosen: T[] = [];
  const seen = new Set<string>();
  const longest = Math.max(0, ...groups.map((g) => g.length));
  for (let pass = 0; pass < longest; pass++) {
    for (let i = 0; i < groups.length; i++) {
      const group = groups[(offset + i) % groups.length];
      if (pass >= group.length) continue;
      const card = group[(offset + pass) % group.length];
      if (seen.has(card.prompt)) continue;
      seen.add(card.prompt);
      chosen.push(card);
      if (chosen.length === limit) return chosen;
    }
  }
  return chosen;
}
