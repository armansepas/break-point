import { ModeGrid } from "@/components/Modes";
import { ReturnLink } from "@/components/Navbar";
export default function Play() {
  return (
    <main className="wrap lobby">
      <div className="eyebrow">Break Point / Play</div>
      <h1>Choose a game</h1>
      <ReturnLink />
      <ModeGrid />
      <a className="line" href="/#journeys">
        Find a lesson by topic →
      </a>
    </main>
  );
}
