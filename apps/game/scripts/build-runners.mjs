import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
const dir = "public/practice-runtime";
mkdirSync(dir, { recursive: true });
for (const lang of ["javascript", "python", "sql"]) {
  await build({
    entryPoints: ["scripts/runners/worker.mjs"],
    outfile: dir + "/" + lang + ".js",
    alias: { runner: resolve("scripts/runners/" + lang + ".mjs") },
    format: "esm",
    target: "es2022",
    bundle: true,
    minify: true,
    legalComments: "eof",
    external: ["fs", "path", "crypto", "module", "node:*"],
  });
}
copyFileSync(
  "node_modules/@antonz/python-wasi/dist/python.wasm",
  dir + "/python.wasm",
);
copyFileSync(
  "node_modules/@antonz/python-wasi/LICENSE",
  dir + "/python-LICENSE.txt",
);
