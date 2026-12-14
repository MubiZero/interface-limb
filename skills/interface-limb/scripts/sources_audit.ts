#!/usr/bin/env bun
// sources_audit: a first map of what in a project may be stale, dead, duplicated or left over.
//   bun scripts/sources_audit.ts <dir> [--json]
// Prints: docs with their last-change date, backup-style names (split into live ones with a misleading name and ones
// nothing mentions), files no other file mentions, commented-out code, TODO/FIXME counts, mock and demo folders.
// Tests, test fixtures, licences, asset text and platform-generated runners are left out of the dead-code lists:
// a test is an entry point, not a file someone forgot. Heuristic by design. Blind spots: files loaded by routers,
// configs, reflection or string-built paths look unreferenced; a doc can be old and still right.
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
// Config that wires code in by name (manifests, build files, plists): a reference from here keeps a file alive.
const configExt = new Set([".json", ".yaml", ".yml", ".xml", ".plist", ".gradle", ".kts", ".toml", ".properties", ".ini", ".cfg", ".mod", ".pbxproj", ".storyboard", ".xib"]);
const backupName = /(^|[_\-. ])(old|copy|backup|bak|orig|tmp|new|legacy|deprecated|unused|draft|wip)([_\-. ]|$)|[_\-.]v\d+([_\-.]|$)|[a-z]2$/i;
const mockDir = /^(mocks?|demos?|samples?|prototypes?|playground|sandbox|scratch|examples?|_archive|archive|old)$/i;
// Entry points and furniture that no other file is expected to mention.
const isTest = (r: string) => /(^|\/)(test|tests|__tests__|spec|integration_test|e2e)\//.test(r) || /[._-](test|spec)\.\w+$/.test(r);
const isFixture = (r: string) => /(^|\/)(fixtures?|__fixtures__|testdata|test_data|goldens?|snapshots?|__snapshots__)\//.test(r);
const isGenerated = (r: string) => /(^|\/)(Runner|RunnerTests|Flutter|ephemeral|generated)\//.test(r) || /GeneratedPluginRegistrant|\.g\.dart$|\.freezed\.dart$|\.pb\.\w+$/.test(r);
// A doc is prose someone maintains: markdown-like files, and only README/CHANGELOG/NOTES-style .txt (not licences,
// word lists or model vocabularies shipped as assets).
const isDoc = (f: string) => {
  const e = extname(f), n = basename(f);
  if (!docExt.has(e) || /^(license|licence|copying|notice|ofl)([-_.]|$)/i.test(n)) return false;
  return e !== ".txt" || /^(readme|changelog|changes|notes|todo|history)\b/i.test(n);
};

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
  if (codeExt.has(e) || docExt.has(e) || configExt.has(e)) {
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
const docs = files.filter(isDoc).map((f) => {
  const d = lastChange(f);
  return { file: relative(root, f), changed: d, ageDays: ageDays(d), namesYear: namedYear(f) };
}).sort((a, b) => (a.namesYear ?? 9999) - (b.namesYear ?? 9999) || b.ageDays - a.ageDays);

// Only code and config count as a reference (a stale doc naming a file does not keep it alive), and the name
// must appear as a whole path token, not inside another word.
const all = [...text.entries()];
const mentioned = (f: string, name: string) => {
  const token = new RegExp(`(^|[^\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\.\\w+)?(["'\`/)\\s.(,;:<>\\]]|$)`, "m");
  return all.some(([g, t]) => g !== f && !docExt.has(extname(g)) && token.test(t));
};

// Backup-style names: a live file with a version in its name misleads (which one is real?) but is not dead; a test
// named after it follows it. Report the two kinds apart so "home_v2" in use is not mistaken for a leftover.
const backupLive: string[] = [];
const backupDead: string[] = [];
for (const f of files) {
  const r = relative(root, f);
  if (isFixture(r) || isGenerated(r)) continue;
  if (!backupName.test(basename(r, extname(r))) && !r.split("/").some((s) => /^(legacy|deprecated|old|backup)$/i.test(s))) continue;
  if (isTest(r)) continue; // tests follow the file they test; their names are reported through it
  (!mentioned(f, basename(f, extname(f))) ? backupDead : backupLive).push(r);
}
const backups = [...backupDead, ...backupLive];

// Files whose base name no other text file mentions.
const orphans: string[] = [];
let skippedEntry = 0;
for (const f of files) {
  const e = extname(f);
  if (!codeExt.has(e)) continue;
  const r = relative(root, f);
  if (isTest(r) || isFixture(r) || isGenerated(r)) { skippedEntry++; continue; }
  const name = basename(f, e);
  if (["index", "main", "app", "App", "page", "layout", "_app", "styles", "global", "globals"].includes(name)) continue;
  if ([".html", ".gohtml", ".tmpl"].includes(e) && !mockDirs.some((m) => r.startsWith(m + "/"))) continue; // pages are entry points
  if (!mentioned(f, name)) orphans.push(r);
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

const report = { root, docs, backups, backupLive, backupDead, orphans, skippedEntry, commented, todos, mockDirs };
if (asJson) { console.log(JSON.stringify(report, null, 2)); process.exit(0); }

const top = <T,>(a: T[], n = 25) => a.slice(0, n);
console.log(`# Sources audit: ${root}\n`);
console.log(`Heuristic. "No reference found" is not "unused": check routers, configs and dynamic loads before acting.\n`);
console.log(`## Docs by age (${docs.length})`);
for (const d of top(docs)) console.log(`- ${d.changed}  ${d.ageDays} d${d.namesYear ? `  names ${d.namesYear}` : ""}  ${d.file}`);
console.log(`\n## Backup-style or legacy names, nothing mentions them (${backupDead.length}): likely leftovers`);
for (const b of top(backupDead)) console.log(`- ${b}`);
console.log(`\n## Backup-style or legacy names still in use (${backupLive.length}): live; if the name means a version, it misleads`);
for (const b of top(backupLive)) console.log(`- ${b}`);
console.log(`\n## Code files no other file mentions (${orphans.length}; ${skippedEntry} tests, fixtures and generated files not counted)`);
for (const o of top(orphans)) console.log(`- ${o}`);
console.log(`\n## Commented-out code, lines per file (${commented.length} files)`);
for (const c of top(commented)) console.log(`- ${c.lines}  ${c.file}`);
console.log(`\n## TODO / FIXME / HACK (${todos.reduce((a, t) => a + t.count, 0)} in ${todos.length} files)`);
for (const t of top(todos, 15)) console.log(`- ${t.count}  ${t.file}`);
console.log(`\n## Mock, demo, archive folders (${mockDirs.length})`);
for (const m of mockDirs) console.log(`- ${m}`);
