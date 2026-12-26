import crypto from "node:crypto";
import type { ContentNote, ContentRegistry } from "../registry.ts";
import type { Difficulty, ManifestChallenge } from "../schemas.ts";

const XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 10,
  medium: 15,
  hard: 25,
  expert: 35,
  boss: 40,
};

export function parseInterviewNote(
  note: ContentNote,
  registry: ContentRegistry,
): ManifestChallenge[] {
  if (note.type !== "interview") return [];
  const challenges: ManifestChallenge[] = [];
  const lines = note.body.split("\n");

  const introduction = note.body.split(/^###\s+Q\d+/m, 1)[0];
  const setup = /^> \[!tip\] Starting example\n> (.+)$/m.exec(introduction)?.[1].trim();

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const qMatch = /^###\s+Q(\d+)\s*[·•-]\s*(easy|medium|hard|expert)\s*[·•-]\s*(.+)$/i.exec(line);
    if (!qMatch) {
      i++;
      continue;
    }

    const qNum = qMatch[1];
    const difficulty = qMatch[2].toLowerCase() as Difficulty;
    const promptHeader = qMatch[3].replace(/#level\/\w+/g, "").trim();

    // Collect body until next ### heading or ## heading or lesson-nav
    const blockLines: string[] = [];
    i++;
    while (
      i < lines.length &&
      !/^#{2,3}\s+/.test(lines[i]) &&
      !lines[i].startsWith("> [!lesson-nav]")
    ) {
      blockLines.push(lines[i]);
      i++;
    }

    const blockText = blockLines.join("\n").trim();
    const answerStart = blockText.search(/^>\s*\[!success\]-?\s*Answer/im);
    const beforeAnswer = answerStart > 0 ? blockText.slice(0, answerStart).trim() : "";
    // The final folded hint belongs to the learner, separate from the answer.
    const hintMatch = /(?:^|\n)> \[!tip\]- Hint\n((?:> [^\n]+\n?)+)$/i.exec(beforeAnswer);
    const hint = hintMatch?.[1].replace(/^> /gm, "").trim();
    const promptExtra = beforeAnswer.slice(0, hintMatch?.index ?? beforeAnswer.length).trim();
    const answerBlock = answerStart >= 0 ? blockText.slice(answerStart) : "";

    const answerMarkdown = answerBlock
      .split("\n")
      .slice(1)
      .map((l) => l.replace(/^>\s?/, ""))
      .join("\n")
      .trim();

    // Find **Learn it** wikilink
    const learnMatch = /\*\*Learn it:?\*\*\s*[·•:-]?\s*\[\[([^\]]+)\]\]/i.exec(answerMarkdown)
      ?? /\[\[([^\]]+)\]\]/.exec(answerMarkdown);

    let lessonId: string | null = null;
    let lessonTitle: string | null = null;
    let lessonAnchor: string | null = null;
    let docsUrl: string | null = null;

    if (learnMatch) {
      const resolved = registry.resolveWikilink(learnMatch[1]);
      if (resolved.note) {
        lessonId = resolved.note.id;
        lessonTitle = resolved.note.title;
        lessonAnchor = resolved.anchor;
        docsUrl = resolved.url;
      }
    }

    const prompt = promptExtra ? `${promptHeader}\n\n${promptExtra}` : promptHeader;
    const challengeId = `${note.id}::q${qNum}`;
    const contentHash = crypto
      .createHash("sha256")
      .update(`${challengeId}|${prompt}|${answerMarkdown}|${hint ?? ""}${setup ? "|" + setup : ""}`)
      .digest("hex")
      .slice(0, 16);

    challenges.push({
      id: challengeId,
      sourceType: "interview_recall",
      topicId: note.topicId,
      lessonId,
      lessonTitle,
      lessonAnchor,
      docsUrl,
      difficulty,
      xpReward: XP_BY_DIFFICULTY[difficulty] ?? 15,
      setup,
      prompt,
      hint,
      answerMarkdown,
      contentHash,
    });
  }

  return challenges;
}
