import { notFound } from "next/navigation";
import { getChallengeById, getGameById, toPublicChallenge } from "@/lib/manifest";
import { BattleArena, type PublicGameCartridge } from "@/components/BattleArena";

export default async function GameCartridgePage(props: {
  params: Promise<{ gameId: string }>;
}) {
  const { gameId } = await props.params;
  const cartridge = getGameById(decodeURIComponent(gameId));
  if (!cartridge) notFound();

  // Strip server-only answer indices before sending cartridge to client!
  const publicGame: PublicGameCartridge = {
    game_id: cartridge.game_id,
    title: cartridge.title,
    topic: cartridge.topic,
    encounters: cartridge.encounters.map((enc) => ({
      id: enc.id,
      title: enc.title,
      subtitle: enc.subtitle,
      boss: enc.boss,
      monster: enc.monster,
      challenges: enc.challenges.map((ch) => {
        const synced = getChallengeById(ch.id);
        if (synced) return toPublicChallenge(synced);
        return {
          id: ch.id,
          sourceType: "game_mcq",
          topicId: cartridge.topic.toLowerCase(),
          lessonId: null,
          lessonTitle: ch.lesson,
          lessonAnchor: ch.anchor ?? null,
          docsUrl: null,
          difficulty: ch.difficulty,
          xpReward: ch.xp,
          prompt: ch.prompt,
          code: ch.code,
          options: ch.options,
          gameId: cartridge.game_id,
          encounterId: enc.id,
        };
      }),
    })),
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <BattleArena game={publicGame} />
    </main>
  );
}
