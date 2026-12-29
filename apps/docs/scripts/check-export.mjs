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
const byStem = new Map(lessons.map(lesson => [
  lesson.relPath.split("/").pop().replace(/\.mdx$/, ""), lesson,
]));
const route = read("../../../.agents/tools/reading-order.txt").trim().split(/\r?\n+/)
  .map(stem => byStem.get(stem));
assert.equal(route.length, lessons.length);

for (const [index, lesson] of route.entries()) {
  const article = page(lesson.docsUrl);
  const nav = article.match(/<nav class="lesson-nav"[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(nav, "Missing lesson navigation for " + lesson.id);
  assert.ok(!article.includes('data-callout="lesson-nav"'), lesson.id);
  for (const [rel, target] of [["prev", route[index - 1]], ["next", route[index + 1]]]) {
    const href = nav.match(new RegExp(`rel="${rel}" href="([^"]+)"`))?.[1];
    assert.equal(href, target?.docsUrl, lesson.id + " " + rel);
  }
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

// Guides are docs-only and must never add prerequisites to the game manifest.
const library = JSON.parse(read("../out/api/library"));
for (const topicId of new Set(lessons.map(l => l.topicId))) {
  const url = "/80-20/" + topicId;
  assert.equal(library.filter(n => n.topicId === topicId && n.docsUrl === url).length, 1, url);
  const guide = page(url);
  const links = [...guide.matchAll(/href="(\/docs\/[^"]+#8020)"/g)];
  const expected = lessons.filter(l => l.topicId === topicId && ["concept", "howto"].includes(l.type));
  assert.deepEqual(links.map(match => match[1]).sort(), expected.map(l => l.docsUrl + "#8020").sort(), url);
  assert.ok(guide.includes("Work through it") && guide.includes("<summary"), url);
  const core = guide.split('class="more-lessons"')[0].match(/href="\/docs\/[^"]+#8020"/g) ?? [];
  assert.equal(core.length, Math.max(1, Math.round(expected.length / 5)), url);
  for (const [, href] of links) {
    assert.ok(lessons.some(l => l.topicId === topicId && l.docsUrl + "#8020" === href), href);
    page(href);
  }
}

if (process.env.VERCEL === "1") {
  const home = read("../out/index.html");
  assert.match(home, /class="portal" href="\/open-play"/);
  assert.match(home, /href="\/open-play\/world"/);
  assert.match(page("/saffron"), /href="\/open-play\/world\?track=order"/);
}
