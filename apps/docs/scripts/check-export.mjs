import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const { lessons, challenges } = JSON.parse(
  read("../../../packages/content-sdk/generated/manifest.json"),
);
const pages = new Map();
function page(url) {
  const [path, id] = url.split("#");
  const href = "../out" + path + ".html";
  if (!pages.has(path)) {
    const document = read(href).split("</article>")[0];
    pages.set(path, {
      document,
      ids: new Set(Array.from(document.matchAll(/\sid="([^"]+)"/g), (match) => match[1])),
    });
  }
  const result = pages.get(path);
  if (id) assert.ok(result.ids.has(id), "Missing exported anchor " + url);
  return result.document;
}

for (const card of challenges) {
  assert.ok(card.docsUrl, card.id);
  assert.ok(card.lessonAnchor, card.id);
  page(card.docsUrl);
}
const directory = page("/interviews");
for (const lesson of lessons) {
  const article = page(lesson.docsUrl);
  if (lesson.type === "interview") {
    const subject = "/interviews/" + lesson.topicId;
    assert.ok(directory.includes('href="' + subject + '"'), subject);
    assert.ok(page(subject).includes('href="' + lesson.docsUrl + '"'), lesson.id);
    const hints = article.match(/>Hint<\/summary>/g) ?? [];
    const answers = article.match(/>(?:Answer|Flip)<\/summary>/g) ?? [];
    assert.ok(answers.length && hints.length === answers.length, lesson.id);
  }
  for (const [, link] of article.matchAll(/href="(\/docs\/[^"]+#[^"]+)"/g)) {
    page(link.replaceAll("&amp;", "&"));
  }
}
console.log("Verified exported study links for", lessons.length, "notes and", challenges.length, "questions.");
