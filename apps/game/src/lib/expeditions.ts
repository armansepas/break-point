import {roadExamples} from "./variants";
import frontier from "./frontier-trials.json";
import { manifest, toPublicChallenge } from "./manifest";
import published from "./published-trials.json";
import { regions } from "./world";
import type { PublicGameCartridge } from "@/components/BattleArena";

export const expeditions: PublicGameCartridge[] = regions.map((r, i) => ({
  game_id: "region-" + i,
  title: r.name,
  topic: r.topics
    .map((id) => manifest.topics.find((t) => t.id === id)!.title)
    .join(" · "),
  encounters: r.topics.map((id, j) => {
    // These IDs earned live players their relics. Catalog order must never rotate them.
    const ids = i<4 ? published[id as keyof typeof published] : frontier[("region-"+i+"/"+id) as keyof typeof frontier];
    return {
      id: "trail-" + id,
      title: r.trails[j],
      subtitle: manifest.topics.find((t) => t.id === id)!.title,
      boss: j === 2,
      monster: {
        name: j === 2 ? r.boss : [["The Outrider","The Sentinel"],["Briar hound","Thorn keeper"],["Coal imp","Foundry knight"],["Comet fox","Lunar ghost"],["Reef stalker","Bell diver"],["Bark sentinel","Root giant"],["Magma newt","Obsidian hawk"],["Rail phantom","Bronze courier"]][i][j],
        emoji: "",
      },
      challenges: ids.map(key => {
        const challenge = manifest.challenges.find(c=>c.id===key && c.topicId===id);
        if(!challenge) throw new Error("Missing published challenge "+key);
        return {...toPublicChallenge(challenge),...roadExamples[key]};
      }),
    };
  }),
}));
export const atlas = expeditions.map((g) =>
  g.encounters.map((e) => e.challenges.map((c) => c.id)),
);
