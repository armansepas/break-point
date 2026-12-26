import { lessonLinks } from "./lessons.ts";
import fs from "node:fs";
import path from "node:path";
import { loadContentRegistry, getRepoRoot } from "./registry.ts";
import { parseInterviewNote } from "./parsers/interview.ts";
import { parseGameNote } from "./parsers/game.ts";
import type {
  ContentManifest,
  ManifestChallenge,
  ManifestJourney,
  ManifestJourneyNode,
  ManifestLesson,
  ManifestTopic,
  GameCartridge,
} from "./schemas.ts";

export function buildManifestAndMeta(repoRoot = getRepoRoot()): ContentManifest {
  const registry = loadContentRegistry(repoRoot);
  const orderPath = path.join(repoRoot, ".agents", "tools", "reading-order.txt");
  const orderGroups = fs.existsSync(orderPath)
    ? fs
        .readFileSync(orderPath, "utf8")
        .trim()
        .split(/\n\n+/)
        .map((block) => block.split("\n").map((s) => s.trim()).filter(Boolean))
    : [];

  const orderPosition = new Map<string, number>();
  let globalPos = 0;
  for (const group of orderGroups) {
    for (const stem of group) {
      orderPosition.set(stem.toLowerCase(), globalPos++);
    }
  }

  // Group notes by topic
  const topicFolders = new Map<string, typeof registry.notes>();
  for (const note of registry.notes) {
    const arr = topicFolders.get(note.topic) ?? [];
    arr.push(note);
    topicFolders.set(note.topic, arr);
  }

  const topics: ManifestTopic[] = [];
  const lessons: ManifestLesson[] = [];
  const journeys: ManifestJourney[] = [];
  const challenges: ManifestChallenge[] = [];
  const games: GameCartridge[] = [];

  const sortedTopicNames = Array.from(topicFolders.keys()).sort((a, b) => {
    const aPos = orderPosition.get(`_${a}`.toLowerCase()) ?? 99999;
    const bPos = orderPosition.get(`_${b}`.toLowerCase()) ?? 99999;
    return aPos - bPos || a.localeCompare(b);
  });

  // Generate root content/notes/meta.json for Fumadocs
  const notesDir = path.join(repoRoot, "content", "notes");
  fs.writeFileSync(
    path.join(notesDir, "meta.json"),
    JSON.stringify({ title: "Topics", pages: sortedTopicNames }, null, 2) + "\n",
    "utf8",
  );

  sortedTopicNames.forEach((topicName, topicIdx) => {
    const topicNotes = topicFolders.get(topicName) ?? [];
    topicNotes.sort((a, b) => {
      const aPos = orderPosition.get(a.stem.toLowerCase()) ?? 99999;
      const bPos = orderPosition.get(b.stem.toLowerCase()) ?? 99999;
      return aPos - bPos || a.stem.localeCompare(b.stem);
    });

    const entryMap = topicNotes.find((n) => n.stem === `_${topicName}`) ?? topicNotes[0];
    const topicId = entryMap.topicId;

    // Generate topic meta.json for Fumadocs sidebar order
    const topLevelPages: string[] = [];
    const subFolders = new Set<string>();
    for (const n of topicNotes) {
      const relInsideTopic = n.relPath.slice(topicName.length + 1);
      if (relInsideTopic.includes("/")) {
        subFolders.add(relInsideTopic.split("/")[0]);
      } else {
        topLevelPages.push(n.stem);
      }
    }
    const topicPages = [...topLevelPages, ...Array.from(subFolders).sort()];
    fs.writeFileSync(
      path.join(notesDir, topicName, "meta.json"),
      JSON.stringify({ title: topicName, pages: topicPages }, null, 2) + "\n",
      "utf8",
    );

    // If Interview subfolder exists, generate Interview/meta.json
    if (subFolders.has("Interview")) {
      const interviewPages = topicNotes
        .filter((n) => n.relPath.startsWith(`${topicName}/Interview/`))
        .map((n) => n.stem);
      fs.writeFileSync(
        path.join(notesDir, topicName, "Interview", "meta.json"),
        JSON.stringify({ title: `${topicName} Interview`, pages: interviewPages }, null, 2) + "\n",
        "utf8",
      );
    }

    const journeyNodes: ManifestJourneyNode[] = [];
    let lessonCount = 0;
    let interviewCount = 0;
    let gameCount = 0;

    topicNotes.forEach((n, idx) => {
      lessons.push({
        id: n.id,
        title: n.title,
        description: n.description,
        topicId,
        type: n.type,
        status: n.status,
        levels: n.levels,
        relPath: n.relPath,
        docsUrl: n.docsUrl,
        orderIndex: idx,
        contentHash: n.contentHash,
      });

      if (n.type === "interview") {
        const parsed = parseInterviewNote(n, registry);
        challenges.push(...parsed);
        interviewCount += parsed.length;
        if (parsed.length > 0) {
          journeyNodes.push({
            id: `${topicId}:interview:${n.id}`,
            nodeType: "interview_drill",
            refId: n.id,
            title: n.title,
            orderIndex: journeyNodes.length,
            docsUrl: n.docsUrl,
          });
        }
      } else if (n.type === "game") {
        const parsed = parseGameNote(n, registry);
        if (parsed && parsed.errors.length === 0) {
          games.push(parsed.cartridge);
          challenges.push(...parsed.challenges);
          gameCount++;
          for (const enc of parsed.cartridge.encounters) {
            journeyNodes.push({
              id: `${topicId}:game:${parsed.cartridge.game_id}:${enc.id}`,
              nodeType: enc.boss ? "boss" : "game_encounter",
              refId: `${parsed.cartridge.game_id}:${enc.id}`,
              title: enc.title,
              orderIndex: journeyNodes.length,
              docsUrl: n.docsUrl,
            });
          }
        }
      } else if (n.type !== "map") {
        lessonCount++;
        journeyNodes.push({
          id: `${topicId}:lesson:${n.id}`,
          nodeType: "lesson",
          refId: n.id,
          title: n.title,
          orderIndex: journeyNodes.length,
          docsUrl: n.docsUrl,
        });
      }
    });

    topics.push({
      id: topicId,
      title: topicName,
      folder: topicName,
      docsUrl: entryMap.docsUrl,
      orderIndex: topicIdx,
      lessonCount,
      interviewCount,
      gameCount,
    });

    if (journeyNodes.length > 0) {
      journeys.push({
        id: `journey:${topicId}`,
        slug: topicId,
        title: `${topicName} Journey`,
        topicId,
        kind: "topic",
        nodes: journeyNodes,
      });
    }
  });

  const manifest: ContentManifest = {
    generatedAt: new Date().toISOString(),
    stats: {
      topics: topics.length,
      lessons: lessons.length,
      sources: registry.sources.length,
      journeys: journeys.length,
      challenges: challenges.length,
      gameCartridges: games.length,
    },
    topics,
    lessons,
    journeys,
    challenges,
    games,
  };

  const outDir = path.join(repoRoot, "packages", "content-sdk", "generated");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

  // Emit static per-lesson JSON payloads for apps/docs CDN so serverless apps/game Lesson Drawer works anywhere
  const cdnLessonsDir = path.join(repoRoot, "apps", "docs", "public", "content-api");
  fs.mkdirSync(cdnLessonsDir, { recursive: true });
  for (const n of registry.notes) {
    if (!n.id) continue;
    const cleaned = n.body
      .replace(/\n\n> \[!lesson-nav\][\s\S]*$/m, "")
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
      .trim();
    const outFile = path.join(cdnLessonsDir, `${n.id}.json`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(
      outFile,
      JSON.stringify({
        id: n.id,
        title: n.title,
        description: n.description,
        topic: n.topic,
        levels: n.levels,
        docsUrl: n.docsUrl,
        markdown: cleaned,
        links: lessonLinks(cleaned, registry),
      }),
      "utf8",
    );
  }
  return manifest;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const m = buildManifestAndMeta();
  console.log(
    `Manifest built: ${m.stats.topics} topics, ${m.stats.lessons} notes, ${m.stats.journeys} journeys, ${m.stats.challenges} challenges (${m.stats.gameCartridges} games)`,
  );
}
