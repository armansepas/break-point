import { z } from "zod";

export const DifficultySchema = z.enum(["easy", "medium", "hard", "expert", "boss"]);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const GameChallengeSchema = z.object({
  id: z.string().min(1),
  difficulty: z.enum(["easy", "medium", "hard", "boss"]),
  xp: z.number().int().positive(),
  prompt: z.string().min(1),
  hint: z.string().min(1).optional(),
  code: z.string().optional(),
  options: z.array(z.string().min(1)).min(2).max(6),
  answer: z.number().int().nonnegative(),
  explanation: z.string().min(1),
  lesson: z.string().min(1),
  anchor: z.string().optional(),
}).refine((c) => c.answer < c.options.length, {
  message: "answer index out of range",
}).refine((c) => new Set(c.options).size === c.options.length, {
  message: "duplicate options in challenge",
});

export const GameEncounterSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  boss: z.boolean().default(false),
  monster: z.object({
    name: z.string().min(1),
    emoji: z.string().min(1),
    taunt: z.string().optional(),
  }),
  challenges: z.array(GameChallengeSchema).min(1),
});

export const GameCartridgeSchema = z.object({
  schema_version: z.literal(1),
  game_id: z.string().min(1),
  title: z.string().min(1),
  topic: z.string().min(1),
  encounters: z.array(GameEncounterSchema).min(1),
});

export type GameCartridge = z.infer<typeof GameCartridgeSchema>;

export interface ManifestTopic {
  id: string;
  title: string;
  folder: string;
  docsUrl: string;
  orderIndex: number;
  lessonCount: number;
  interviewCount: number;
  gameCount: number;
}

export interface ManifestLesson {
  id: string;
  title: string;
  description: string;
  topicId: string;
  type: string;
  status: string;
  levels: string[];
  relPath: string;
  docsUrl: string;
  orderIndex: number;
  contentHash: string;
}

export interface ManifestChallenge {
  id: string;
  sourceType: "game_mcq" | "interview_recall";
  topicId: string;
  lessonId: string | null;
  lessonTitle: string | null;
  lessonAnchor: string | null;
  docsUrl: string | null;
  difficulty: Difficulty;
  xpReward: number;
  setup?: string;
  prompt: string;
  hint?: string;
  code?: string;
  options?: string[];
  answerIndex?: number;
  answerMarkdown?: string;
  explanation?: string;
  gameId?: string;
  encounterId?: string;
  contentHash: string;
}

export interface ManifestJourneyNode {
  id: string;
  nodeType: "lesson" | "interview_drill" | "game_encounter" | "boss";
  refId: string;
  title: string;
  orderIndex: number;
  docsUrl: string | null;
}

export interface ManifestJourney {
  id: string;
  slug: string;
  title: string;
  topicId: string;
  kind: "topic" | "track";
  nodes: ManifestJourneyNode[];
}

export interface ContentManifest {
  generatedAt: string;
  stats: {
    topics: number;
    lessons: number;
    sources: number;
    journeys: number;
    challenges: number;
    gameCartridges: number;
  };
  topics: ManifestTopic[];
  lessons: ManifestLesson[];
  journeys: ManifestJourney[];
  challenges: ManifestChallenge[];
  games: GameCartridge[];
}
