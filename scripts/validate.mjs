import { readdir, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve, extname, dirname } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const errors = [];
const htmlFiles = [];
const jsFiles = [];
const ignored = new Set(["mailto:", "tel:", "javascript:", "data:", "http:", "https:", "//"]);

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", ".wrangler", "dist"].includes(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile()) {
      if (full.endsWith(".html")) htmlFiles.push(full);
      if (full.endsWith(".js") && !full.includes(join("node_modules", ""))) jsFiles.push(full);
    }
  }
}
function localTarget(raw, source) {
  const value = raw.trim().replaceAll("&amp;", "&");
  if (!value || value.startsWith("#") || [...ignored].some(prefix => value.startsWith(prefix))) return null;
  const clean = value.split("#")[0].split("?")[0];
  if (!clean) return null;
  let decoded;
  try { decoded = decodeURIComponent(clean); } catch { errors.push(`${source}: malformed URL encoding in ${raw}`); return null; }
  const target = decoded.startsWith("/") ? resolve(root, "." + decoded) : resolve(dirname(source), decoded);
  return target;
}
await walk(root);
for (const file of htmlFiles) {
  const source = await readFile(file, "utf8");
  const label = file.slice(root.length + 1);
  if (!/<html\\b[^>]*\\blang=["']ar["']/i.test(source)) errors.push(`${label}: missing Arabic lang metadata`);
  if (!/<html\\b[^>]*\\bdir=["']rtl["']/i.test(source)) errors.push(`${label}: missing RTL direction`);
  const ids = new Set();
  for (const match of source.matchAll(/\\bid=["']([^"']+)["']/g)) {
    if (ids.has(match[1])) errors.push(`${label}: duplicate id "${match[1]}"`);
    ids.add(match[1]);
  }
  for (const match of source.matchAll(/\\b(?:href|src)=["']([^"']+)["']/gi)) {
    const raw = match[1];
    const target = localTarget(raw, file);
    if (!target) continue;
    if (!existsSync(target)) errors.push(`${label}: missing local reference "${raw}"`);
  }
}
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (result.status !== 0) errors.push(`${file.slice(root.length + 1)}: JavaScript syntax check failed\\n${result.stderr || result.stdout}`);
}
if (!htmlFiles.length) errors.push("No HTML pages found.");
if (errors.length) {
  console.error(`Validation failed: ${errors.length} issue(s)`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Validation passed: ${htmlFiles.length} HTML pages, ${jsFiles.length} JavaScript files; RTL metadata, duplicate IDs, local references and JS syntax checked.`);
