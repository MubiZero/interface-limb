#!/usr/bin/env bun
// sources_audit: a first map of what in a project may be stale, dead, duplicated or left over.
//   bun scripts/sources_audit.ts <dir> [--json]
// Prints: docs with their last-change date, backup-style names, files no other file mentions, commented-out code,
// TODO/FIXME counts, mock and demo folders. Heuristic by design. Blind spots: files loaded by routers, configs,
// reflection or string-built paths look unreferenced; a doc can be old and still right; generated code is noisy.
// Say "no reference found", never "unused", until you have opened the callers.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, basename, extname, resolve } from "node:path";

const arg = process.argv[2];
if (!arg) { console.error("usage: bun scripts/sources_audit.ts <dir> [--json]"); process.exit(2); }
const root = resolve(arg);
const asJson = process.argv.includes("--json");

const skipDirs = new Set(["node_modules", ".git", "build", "dist", ".dart_tool", "Pods", "vendor", ".next", "out", "coverage", ".gradle", "target"]);
const codeExt = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".dart", ".go", ".html", ".css", ".scss", ".vue", ".svelte", ".kt", ".swift", ".py", ".tmpl", ".gohtml"]);
const docExt = new Set([".md", ".mdx", ".txt", ".rst", ".adoc"]);
const backupName = /(^|[_\-. ])(old|copy|backup|bak|orig|tmp|temp|new|legacy|deprecated|unused|draft|wip)([_\-. ]|$)|[_\-.]v\d+([_\-.]|$)|[a-z]2$/i;
const mockDir = /^(mocks?|demos?|samples?|prototypes?|playground|sandbox|scratch|examples?|_archive|archive|old)$/i;

const files: string[] = [];
const mockDirs: string[] = [];
const walk = (d: string) => {
  for (const n of readdirSync(d)) {
    if (skipDirs.has(n) || n.startsWith(".")) continue;
    const p = join(d, n);
    const st = statSync(p);
    if (st.isDirectory()) { if (mockDir.test(n)) mockDirs.push(relative(root, p)); walk(p); }
    else if (st.size < 2_000_000) files.push(p);
  }
};
walk(root);

const text = new Map<string, string>();
for (const f of files) {
  const e = extname(f);
  if (codeExt.has(e) || docExt.has(e) || e === ".json" || e === ".yaml" || e === ".yml") {
    try { text.set(f, readFileSync(f, "utf8")); } catch {}
  }
}

function lastChange(f: string): string {
  const p = Bun.spawnSync(["git", "log", "-1", "--format=%cs", "--", f], { cwd: root, stdout: "pipe", stderr: "ignore" });
  const d = p.stdout.toString().trim();
  return d || new Date(statSync(f).mtimeMs).toISOString().slice(0, 10) + " (mtime)";
}
const ageDays = (d: string) => Math.round((Date.now() - Date.parse(d.slice(0, 10))) / 86_400_000);

// The date a doc speaks for can be older than its last commit: take the latest year named in its file name or
// first lines, so "design-notes-2023.md" committed last week still reads as 2023.
const namedYear = (f: string) => {
  const head = basename(f) + " " + (text.get(f) ?? "").split("\n").slice(0, 15).join(" ");
  const ys = [...head.matchAll(/\b(19[89]\d|20[0-4]\d)\b/g)].map((m) => +m[1]);
  return ys.length ? Math.max(...ys) : null;
};
const docs = files.filter((f) => docExt.has(extname(f))).map((f) => {
  const d = lastChange(f);
  return { file: relative(root, f), changed: d, ageDays: ageDays(d), namesYear: namedYear(f) };
}).sort((a, b) => (a.namesYear ?? 9999) - (b.namesYear ?? 9999) || b.ageDays - a.ageDays);

const backups = files.map((f) => relative(root, f)).filter((r) => backupName.test(basename(r, extname(r))) || r.split("/").some((s) => /^(legacy|deprecated|old|backup)$/i.test(s)));

// Files whose base name no other text file mentions.
const all = [...text.entries()];
const orphans: string[] = [];
for (const f of files) {
  const e = extname(f);
  if (!codeExt.has(e)) continue;
  const name = basename(f, e);
  if (["index", "main", "app", "App", "page", "layout", "_app", "styles", "global", "globals"].includes(name)) continue;
  if ([".html", ".gohtml", ".tmpl"].includes(e) && !mockDirs.some((m) => relative(root, f).startsWith(m + "/"))) continue; // pages are entry points
  // Only code and config count as a reference (a stale doc naming a file does not keep it alive), and the name
  // must appear as a whole path token, not inside another word.
  const token = new RegExp(`(^|[^\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\.\\w+)?(["'\`/)\\s]|$)`, "m");
  const found = all.some(([g, t]) => g !== f && !docExt.has(extname(g)) && token.test(t));
  if (!found) orphans.push(relative(root, f));
}

// A comment line that reads like code: it starts with a statement or ends like one. Prose comments with brackets pass.
const startsCode = /^(if|for|while|return|const|final|var|let|await|import|export|function|class|def|func|print|console\.|document\.|window\.|setState|[\w.$\[\]]+\s*(\(.*\)\s*;|\+=|-=|=(?!=)))/;
const endsCode = /(;|\{|\}|\)\s*;|=>\s*\{?)\s*$/;
const isCodeComment = (b: string) => !/^\s*$/.test(b) && !/[.!?:]\s*$/.test(b) && (startsCode.test(b.trim()) || endsCode.test(b));
const commented: { file: string; lines: number }[] = [];
const todos: { file: string; count: number }[] = [];
for (const [f, t] of all) {
  if (!codeExt.has(extname(f))) continue;
  let n = 0, todo = 0;
  for (const line of t.split("\n")) {
    const m = line.match(/^\s*(\/\/(?!\/)|#(?![!#])|<!--)\s?(.*)$/);
    if (m && isCodeComment(m[2]) && !/^\s*(TODO|FIXME|NOTE|eslint|@|prettier|ignore)/i.test(m[2])) n++;
    if (/\b(TODO|FIXME|HACK|XXX)\b/.test(line)) todo++;
  }
  if (n >= 1) commented.push({ file: relative(root, f), lines: n });
  if (todo) todos.push({ file: relative(root, f), count: todo });
}
commented.sort((a, b) => b.lines - a.lines);
todos.sort((a, b) => b.count - a.count);

const report = { root, docs, backups, orphans, commented, todos, mockDirs };
if (asJson) { console.log(JSON.stringify(report, null, 2)); process.exit(0); }

const top = <T,>(a: T[], n = 25) => a.slice(0, n);
console.log(`# Sources audit: ${root}\n`);
console.log(`Heuristic. "No reference found" is not "unused": check routers, configs and dynamic loads before acting.\n`);
console.log(`## Docs by age (${docs.length})`);
for (const d of top(docs)) console.log(`- ${d.changed}  ${d.ageDays} d${d.namesYear ? `  names ${d.namesYear}` : ""}  ${d.file}`);
console.log(`\n## Backup-style or legacy names (${backups.length})`);
for (const b of top(backups)) console.log(`- ${b}`);
console.log(`\n## Code files no other file mentions (${orphans.length})`);
for (const o of top(orphans)) console.log(`- ${o}`);
console.log(`\n## Commented-out code, lines per file (${commented.length} files)`);
for (const c of top(commented)) console.log(`- ${c.lines}  ${c.file}`);
console.log(`\n## TODO / FIXME / HACK (${todos.reduce((a, t) => a + t.count, 0)} in ${todos.length} files)`);
for (const t of top(todos, 15)) console.log(`- ${t.count}  ${t.file}`);
console.log(`\n## Mock, demo, archive folders (${mockDirs.length})`);
for (const m of mockDirs) console.log(`- ${m}`);
