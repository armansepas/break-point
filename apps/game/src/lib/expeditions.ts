import { manifest, toPublicChallenge } from "./manifest";
import { regions } from "./world";
import type { PublicGameCartridge } from "@/components/BattleArena";

export const expeditions: PublicGameCartridge[] = regions.map((r, i) => ({
  game_id: "region-" + i,
  title: r.name,
  topic: r.topics
    .map((id) => manifest.topics.find((t) => t.id === id)!.title)
    .join(" · "),
  encounters: r.topics.map((id, j) => {
    const pool = manifest.challenges.filter((c) => c.topicId === id);
    const cards = pool.filter((c) => c.sourceType === "game_mcq");
    const deck = cards.length >= 4 ? cards : pool;
    return {
      id: "trail-" + id,
      title: r.trails[j],
      subtitle: manifest.topics.find((t) => t.id === id)!.title,
      boss: j === 2,
      monster: {
        name: j === 2 ? r.boss : ["The Outrider", "The Sentinel"][j],
        emoji: "",
      },
      challenges: Array.from({ length: 4 + j }, (_, k) =>
        toPublicChallenge(deck[Math.floor((k * deck.length) / (4 + j))]),
      ),
    };
  }),
}));
export const atlas = expeditions.map((g) =>
  g.encounters.map((e) => e.challenges.map((c) => c.id)),
);
