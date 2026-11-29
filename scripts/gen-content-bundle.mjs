import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const files = {};
const posters = [];

function walk(dir, list, filter) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, list, filter);
    else if (filter(e.name)) list.push(p);
  }
}

const md = [];
walk(path.join(root, "content"), md, (n) => n.endsWith(".md"));
for (const p of md) {
  const key = path.relative(root, p).split(path.sep).join("/");
  files[key] = fs.readFileSync(p, "utf8");
}

const assets = [];
walk(path.join(root, "public"), assets, () => true);
for (const p of assets) {
  posters.push(path.relative(path.join(root, "public"), p).split(path.sep).join("/"));
}

const out = "export default " + JSON.stringify({ files, posters }) + ";\n";
fs.mkdirSync(path.join(root, "lib"), { recursive: true });
fs.writeFileSync(path.join(root, "lib/content-bundle.mjs"), out);
console.log("bundle: " + Object.keys(files).length + " md files, " + posters.length + " public files");
