import { build } from "esbuild";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

await build({
    entryPoints: [path.join(root, "src/main.js")],
    outfile: path.join(root, "main.js"),
    bundle: true,
    format: "cjs",
    platform: "node",
    target: "es2020",
    external: ["obsidian", "@codemirror/view", "@codemirror/state"],
    footer: { js: "if (module.exports && module.exports.default) module.exports = module.exports.default;" },
    logLevel: "info",
});

const stylesDir = path.join(root, "styles");
const cssFiles = readdirSync(stylesDir)
    .filter((f) => f.endsWith(".css"))
    .sort();
const css = cssFiles
    .map((f) => readFileSync(path.join(stylesDir, f), "utf8").trimEnd())
    .join("\n\n");
writeFileSync(path.join(root, "styles.css"), css + "\n");
console.log(`Built main.js and styles.css (${cssFiles.length} css parts)`);
