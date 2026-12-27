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

// The language service reads only these bundled declarations and one in-memory file.
const { readFileSync } = await import("node:fs");
await build({
  entryPoints: ["scripts/language-worker.mjs"],
  outfile: dir + "/javascript-lsp.js",
  define: {
    process: "undefined",
    STANDARD_TYPES: JSON.stringify(
      [
        "es5",
        "es2015.core",
        "es2015.collection",
        "es2015.promise",
        "es2015.iterable",
        "es2015.symbol",
        "es2016.array.include",
        "es2019.array",
      ]
        .map((name) =>
          readFileSync(
            "node_modules/typescript/lib/lib." + name + ".d.ts",
            "utf8",
          ),
        )
        .join("\n"),
    ),
  },
  bundle: true,
  format: "esm",
  platform: "browser",
  minify: true,
  legalComments: "eof",
});
copyFileSync(
  "node_modules/typescript/LICENSE.txt",
  dir + "/typescript-LICENSE.txt",
);
