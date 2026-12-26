import rawManifest from "@break-point/content-sdk/manifest";
import type {
  ContentManifest,
  GameCartridge,
  ManifestChallenge,
  ManifestJourney,
  ManifestLesson,
  ManifestTopic,
} from "@break-point/content-sdk";

export const manifest = rawManifest as ContentManifest;

export interface PublicChallenge {
  id: string;
  sourceType: "game_mcq" | "interview_recall";
  topicId: string;
  lessonId: string | null;
  lessonTitle: string | null;
  lessonAnchor: string | null;
  docsUrl: string | null;
  difficulty: ManifestChallenge["difficulty"];
  xpReward: number;
  setup?: string;
  prompt: string;
  hint?: string;
  code?: string;
  options?: string[];
  gameId?: string;
  encounterId?: string;
}

const challengeMap = new Map<string, ManifestChallenge>(
  manifest.challenges.map((c) => [c.id, c]),
);
const topicMap = new Map<string, ManifestTopic>(
  manifest.topics.map((t) => [t.id, t]),
);
const journeyMap = new Map<string, ManifestJourney>(
  manifest.journeys.map((j) => [j.slug, j]),
);
const lessonMap = new Map<string, ManifestLesson>(
  manifest.lessons.map((l) => [l.id, l]),
);
const gameMap = new Map<string, GameCartridge>(
  manifest.games.map((g) => [g.game_id, g]),
);

export function getChallengeById(id: string): ManifestChallenge | undefined {
  return challengeMap.get(id);
}

export function getTopicById(id: string): ManifestTopic | undefined {
  return topicMap.get(id);
}

export function getJourneyBySlug(slug: string): ManifestJourney | undefined {
  return journeyMap.get(slug);
}

export function getLessonMetaById(id: string): ManifestLesson | undefined {
  return lessonMap.get(id);
}

export function getGameById(gameId: string): GameCartridge | undefined {
  return gameMap.get(gameId);
}

/**
 * Strips server-only answers (`answerIndex`, `explanation`, `answerMarkdown`) before
 * sending MCQ challenges to the browser so grading stays tamper-proof.
 */
export function toPublicChallenge(ch: ManifestChallenge): PublicChallenge {
  return {
    id: ch.id,
    sourceType: ch.sourceType,
    topicId: ch.topicId,
    lessonId: ch.lessonId,
    lessonTitle: ch.lessonTitle,
    lessonAnchor: ch.lessonAnchor,
    docsUrl: ch.docsUrl,
    difficulty: ch.difficulty,
    xpReward: ch.xpReward,
    setup: ch.setup,
    prompt: ch.prompt,
    hint: ch.hint,
    code: ch.code,
    options: ch.options,
    gameId: ch.gameId,
    encounterId: ch.encounterId,
  };
}

export function filterChallenges(opts: {
  lesson?: string | null;
  topic?: string | null;
  interview?: string | null;
  gameId?: string | null;
  encounterId?: string | null;
  difficulty?: string | null;
  limit?: number;
}): ManifestChallenge[] {
  let list = manifest.challenges;
  if (opts.lesson) {
    list = list.filter((c) => c.lessonId === opts.lesson);
  }
  if (opts.topic) {
    list = list.filter((c) => c.topicId === opts.topic);
  }
  if (opts.interview) {
    list = list.filter((c) => c.id.startsWith(`${opts.interview}::`));
  }
  if (opts.gameId) {
    list = list.filter((c) => c.gameId === opts.gameId);
  }
  if (opts.encounterId) {
    list = list.filter((c) => c.encounterId === opts.encounterId);
  }
  if (opts.difficulty && opts.difficulty !== "all") {
    list = list.filter((c) => c.difficulty === opts.difficulty);
  }
  return typeof opts.limit === "number" ? list.slice(0, opts.limit) : list;
}

export function getDocsBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_DOCS_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
