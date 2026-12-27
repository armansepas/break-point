import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { landscape } from "../src/wild/arenas.ts";
import { quests } from "../src/wild/campaigns.ts";
import { bounds } from "../src/wild/field.ts";

test("each chapter has its own full-field landscape, separate from picker previews", () => {
  const paths = new Set();
  for (const { biome, chapters } of quests) {
    for (const { id } of chapters) {
      const path = landscape(biome, id);
      assert.ok(!paths.has(path), path);
      paths.add(path);
      const file = readFileSync(new URL("../public" + path, import.meta.url));
      // The deployed terrain files are opaque, lossy WebP (VP8 keyframes).
      assert.equal(file.toString("ascii", 8, 16), "WEBPVP8 ", path);
      const w = file.readUInt16LE(26) & 0x3fff;
      const h = file.readUInt16LE(28) & 0x3fff;
      assert.ok(w >= bounds.w && h >= bounds.h, path);
      assert.equal(w * bounds.h, h * bounds.w, path);
    }
  }
});
