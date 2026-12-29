// Build a public cartography index. Only workspace paths and resolved imports leave this script.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
const root = fileURLToPath(new URL("../../../", import.meta.url));
const roots = [
  "apps/game",
  "apps/docs",
  "packages/db",
  "packages/content-sdk",
  "packages/ui",
];
const files = roots
  .flatMap((r) =>
    readdirSync(join(root, r, "src"), { recursive: true })
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => r + "/src/" + f),
  )
  .sort();
function region(f) {
  if (f.startsWith("apps/docs")) return f.includes("/app/") ? "reader" : "ink";
  if (f.startsWith("packages/db"))
    return f.includes("/schema/") ? "vault" : "forge";
  if (f.startsWith("packages/content-sdk"))
    return /\/(remark|parsers)\//.test(f) ? "lens" : "press";
  if (f.startsWith("packages/ui")) return "glass";
  const p = f.slice("apps/game/src/".length);
  if (p.startsWith("app/api/")) return "gate";
  if (p.startsWith("lib/"))
    return /auth|session|db|progress/.test(p) ? "oath" : "memory";
  if (p.startsWith("components/")) return "loom";
  if (p.startsWith("city/")) return "ruin";
  if (p.startsWith("wild/")) return "wild";
  if (p.startsWith("drift/") || p.startsWith("app/world/")) return "heart";
  if (p.startsWith("app/arcade/")) return "arc";
  return "port";
}
const exportsByName = new Map();
for (const pkg of roots.filter((path) => path.startsWith("packages/"))) {
  const manifest = JSON.parse(
    readFileSync(join(root, pkg, "package.json"), "utf8"),
  );
  for (const [name, value] of Object.entries(manifest.exports)) {
    exportsByName.set(manifest.name + name.slice(1), join(pkg, value));
  }
}
const paths = new Set(files);
const chart = files.map((file) => {
  const modules = ts.preProcessFile(
    readFileSync(join(root, file), "utf8"),
    true,
    true,
  ).importedFiles;
  const links = new Set();
  for (const { fileName: name } of modules) {
    let base;
    if (name.startsWith("."))
      base = relative(root, resolve(root, dirname(file), name));
    else if (name.startsWith("@/"))
      base = file.split("/src/")[0] + "/src/" + name.slice(2);
    else if (name.startsWith("@break-point/")) {
      base = exportsByName.get(name);
      if (!base) continue;
    } else continue;
    base = base.replace(/\.[jt]sx?$/, "");
    const hit = [
      base + ".ts",
      base + ".tsx",
      base + "/index.ts",
      base + "/index.tsx",
    ].find((p) => paths.has(p));
    if (hit) links.add(hit);
  }
  return { file, region: region(file), imports: [...links].sort() };
});
writeFileSync(
  join(root, "apps/game/src/drift/chart.json"),
  JSON.stringify(chart, null, 2) + "\n",
);
