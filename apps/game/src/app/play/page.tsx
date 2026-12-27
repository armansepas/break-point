import { ModeGrid } from "@/components/Modes";
import { ReturnLink } from "@/components/Navbar";
export default function Play() {
  return (
    <main className="wrap lobby">
      <section className="play-scene"><a href="/progress">Your progress →</a>
      <h1>Choose a game</h1>
      <ReturnLink /></section>
      <ModeGrid />
      <a className="line" href="/#journeys">
        Find a lesson by topic →
      </a>
    </main>
  );
}
