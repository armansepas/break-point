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

// Check the practice lab alongside the reading and interview paths.
assert.match(page("/saffron"), /Dinner for two/);
assert.match(page("/docs/Saffron/_Saffron#when-the-confirmation-goes-missing"), /href="\/saffron"/);
assert.match(page("/docs/Job%20Board/_Job%20Board"), /Dinner|Olive Kitchen/);
assert.match(read("../out/fixture_site.py"), /class Menu/);
assert.match(page("/saffron"), /\/world/);
assert.match(page("/interviews/job-board"), /One Order Across Services/);
assert.match(page("/docs/Saffron/Saffron%20Order%20Journey#adventure-practice"), /lunch-42/);

// A working anchor alone is insufficient if the inline explanation disappeared.
const values = page("/docs/JavaScript/JavaScript%20Values%20and%20Types");
for (const [anchor, explanation] of [
  ["coercion", "Coercion is a conversion"],
  ["bigint", "BigInt is JavaScript"],
]) {
  const link = Array.from(values.matchAll(/<a\s[^>]*>/g), ([tag]) => tag)
    .find(tag => tag.includes("#" + anchor + '"') && tag.includes("Programming%20Fundamentals"));
  assert.ok(link?.includes('data-preview="' + explanation), "Missing term preview for " + anchor);
}
const home = read("../out/index.html");
for (const topic of new Set(lessons.map(l => l.topicId))) {
  const map = lessons.find(l => l.topicId === topic && l.type === "map" && !l.docsUrl.includes("/Interview/"));
  if (map) assert.ok(home.includes('href="' + map.docsUrl + '"'), "Missing homepage subject " + topic);
}
