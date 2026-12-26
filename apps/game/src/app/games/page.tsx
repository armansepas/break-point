import { regions, imageFor } from "@/lib/world";
import { expeditions } from "@/lib/expeditions";
import { manifest } from "@/lib/manifest";
import { ArrowUpRight } from "lucide-react";
export default function Games() {
  return (
    <main className="wrap gallery">
      <div className="eyebrow">The Starfall Road</div>
      <h1>Guardians of the road</h1>
      <a className="gold mb-8" href="/adventure">Explore the open field →</a>
      <div className="portraits">
        {regions.map((r, i) => (
          <a
            key={r.name}
            href={"/games/region-" + i}
            style={{ backgroundImage: imageFor(i, true) }}
          >
            <div>
              <small>{r.name} · 3 trials</small>
              <h2>{r.boss}</h2>
              <p>{expeditions[i].topic}</p>
            </div>
          </a>
        ))}
      </div>
      <h2>Side adventures</h2>
      {manifest.games.map((g) => (
        <a className="line" key={g.game_id} href={"/games/" + g.game_id}>
          <span>
            {g.title}
            <small>
              {g.encounters.length} encounters · {g.topic}
            </small>
          </span>
          <ArrowUpRight size={18} />
        </a>
      ))}
    </main>
  );
}
