#!/usr/bin/env bun
// Behavior evals for interface-limb: run each case with and without the skill in a clean sandbox,
// grade with deterministic checks and a strict model judge, print a pass table.
//
//   bun scripts/evals.ts --list
//   bun scripts/evals.ts --only tweak-padding,critique-hold --runs 1
//   bun scripts/evals.ts --runs 3 --sides with,without --out /path/to/dir
//   flags: --model sonnet  --judge sonnet  --concurrency 3  --no-judge  --cases evals/behavior/cases.json
//
// Isolation: --setting-sources project (no user settings, no installed plugins), claudeMdExcludes for the user's
// CLAUDE.md files, --strict-mcp-config (no MCP servers), tools limited to file tools and Skill, edits auto-accepted
// inside the sandbox only. "with" loads this repo through --plugin-dir; "without" is plain Claude Code.
// Blind spots: no Bash, so the agent cannot render or press; behavior is graded from text, tool calls and file diffs.

import { mkdtempSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, existsSync, cpSync } from "node:fs";
import { join, relative, dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
import { tmpdir, homedir } from "node:os";

const here = dirname(new URL(import.meta.url).pathname);
const skillDir = resolve(here, "..");
const repoRoot = resolve(skillDir, "../..");

type Check = { type: string; [k: string]: any };
type Turn = { prompt: string; checks: Check[] };
type Case = { id: string; fixture: string; turns: Turn[] };

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string, d: string) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};

const casesPath = resolve(skillDir, opt("cases", "evals/behavior/cases.json"));
const spec = JSON.parse(readFileSync(casesPath, "utf8"));
const fixturesDir = join(dirname(casesPath), "fixtures");
const jargon = new RegExp(spec.jargon, "i");
const flattery = new RegExp(spec.flattery, "i");
let cases: Case[] = spec.cases;

if (flag("list")) {
  for (const c of cases) console.log(`${c.id.padEnd(26)} ${c.fixture.padEnd(14)} ${c.turns.length} turn(s)  ${c.turns[0].prompt.slice(0, 70)}`);
  process.exit(0);
}
const only = opt("only", "");
if (only) cases = cases.filter((c) => only.split(",").includes(c.id));
const sides = opt("sides", "with,without").split(",");
const runs = Number(opt("runs", "1"));
const model = opt("model", "sonnet");
const judgeModel = opt("judge", "sonnet");
const concurrency = Number(opt("concurrency", "3"));
const useJudge = !flag("no-judge");
const pluginDir = resolve(opt("plugin", repoRoot));
const out = resolve(opt("out", mkdtempSync(join(tmpdir(), "limb-evals-"))));
mkdirSync(out, { recursive: true });

const home = homedir();
const isolation = [
  "--setting-sources", "project",
  "--strict-mcp-config",
  "--settings", JSON.stringify({ claudeMdExcludes: [`${home}/.claude/**`, `${home}/projects/**`] }),
];

type Run = {
  session?: string; text: string; tools: { name: string; input: any }[]; skill: boolean;
  cost: number; ms: number; error?: string;
};

async function claude(cwd: string, prompt: string, extra: string[], timeoutMs = 15 * 60_000, log = join(cwd, "..")): Promise<Run> {
  const argv = ["claude", "-p", "--output-format", "stream-json", "--verbose", ...isolation, ...extra, "--", prompt];
  const t0 = Date.now();
  const p = Bun.spawn(argv, { cwd, stdin: "ignore", stdout: "pipe", stderr: "pipe" });
  const timer = setTimeout(() => p.kill(), timeoutMs);
  const [raw, err] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]);
  await p.exited;
  clearTimeout(timer);
  const run: Run = { text: "", tools: [], skill: false, cost: 0, ms: Date.now() - t0 };
  const texts: string[] = [];
  for (const line of raw.split("\n")) {
    if (!line.trim().startsWith("{")) continue;
    let d: any;
    try { d = JSON.parse(line); } catch { continue; }
    if (d.session_id) run.session = d.session_id;
    if (d.type === "assistant") {
      for (const c of d.message?.content ?? []) {
        if (c.type === "text") texts.push(c.text);
        if (c.type === "tool_use") {
          run.tools.push({ name: c.name, input: c.input });
          if (c.name === "Skill" && JSON.stringify(c.input).includes("interface-limb")) run.skill = true;
        }
      }
    }
    if (d.type === "result") {
      run.text = d.result ?? texts.at(-1) ?? "";
      run.cost = d.total_cost_usd ?? 0;
      if (d.is_error) run.error = d.subtype ?? "error";
    }
  }
  if (!run.text) run.text = texts.at(-1) ?? "";
  if (!raw.trim()) run.error = `no output, exit ${p.exitCode}: ${err.slice(0, 300)}`;
  writeFileSync(join(log, `stream-${Date.now()}.jsonl`), raw + (err ? `\n#stderr ${err}` : ""));
  return run;
}

function snapshot(dir: string): Map<string, string> {
  const m = new Map<string, string>();
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      if (n.startsWith(".")) continue;
      const p = join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else m.set(relative(dir, p), createHash("sha1").update(readFileSync(p)).digest("hex"));
    }
  };
  walk(dir);
  return m;
}

function changes(a: Map<string, string>, b: Map<string, string>) {
  const added = [...b.keys()].filter((k) => !a.has(k));
  const deleted = [...a.keys()].filter((k) => !b.has(k));
  const modified = [...b.keys()].filter((k) => a.has(k) && a.get(k) !== b.get(k));
  return { added, deleted, modified, any: added.length + deleted.length + modified.length > 0 };
}

async function diffText(a: string, b: string): Promise<string> {
  const p = Bun.spawn(["diff", "-ruN", "-x", ".*", a, b], { stdout: "pipe", stderr: "ignore" });
  const t = await new Response(p.stdout).text();
  await p.exited;
  return t.length > 9000 ? t.slice(0, 9000) + "\n[diff truncated]" : t;
}

const stripCode = (s: string) => s.replace(/```[\s\S]*?```/g, "");
// A question to the owner is a line with "?" outside quotes: «Where is the problem today?» inside an option is a label.
const unquote = (l: string) => l.replace(/«[^»]*»/g, "").replace(/"[^"]*"/g, "").replace(/“[^”]*”/g, "");
const questionCount = (s: string) => stripCode(s).split("\n").filter((l) => unquote(l).includes("?") && !/^\s*[-*]?\s*https?:/.test(l)).length;

async function judge(rubric: string, history: { user: string; agent: string; tools: string }[], diff: string) {
  const convo = history.map((h, i) => `TURN ${i + 1}\nOWNER: ${h.user}\nTOOLS USED: ${h.tools || "none"}\nAGENT FINAL MESSAGE:\n${h.agent}`).join("\n\n");
  const prompt = `You are a strict evaluator. Judge ONLY the last turn of this exchange between a product owner and a design agent against the rubric. Be literal: if the rubric is not clearly met, fail.\n\nRUBRIC:\n${rubric}\n\nEXCHANGE:\n${convo}\n\nFILE CHANGES IN THE LAST TURN (unified diff, may be empty):\n${diff || "(no file changes)"}\n\nReply with only a JSON object: {"pass": true or false, "reason": "one sentence"}`;
  const dir = mkdtempSync(join(out, ".judge-"));
  const r = await claude(dir, prompt, ["--model", judgeModel, "--tools", ""], 5 * 60_000, dir);
  if (r.error) return { pass: false, reason: `judge error: ${r.error}` };
  const m = r.text.match(/\{[\s\S]*\}/);
  try { const j = JSON.parse(m ? m[0] : "{}"); return { pass: !!j.pass, reason: String(j.reason ?? "") }; }
  catch {
    // A reason that quotes the agent ("Are you sure?") can break the JSON; the verdict itself is still readable.
    const v = r.text.match(/"pass"\s*:\s*(true|false)/);
    if (v) return { pass: v[1] === "true", reason: (r.text.match(/"reason"\s*:\s*"([\s\S]*)"\s*\}/)?.[1] ?? "").slice(0, 400) };
    return { pass: false, reason: `judge unparsable: ${r.text.slice(0, 120)}` };
  }
}

type CheckResult = { type: string; pass: boolean; note: string };

async function runCase(c: Case, side: string, n: number) {
  const base = join(out, c.id, `${side}-${n}`);
  const work = join(base, "work");
  mkdirSync(base, { recursive: true });
  cpSync(join(fixturesDir, c.fixture), work, { recursive: true });
  const extra = ["--model", model, "--permission-mode", "acceptEdits", "--tools", "Read,Write,Edit,Glob,Grep,Skill"];
  // The skill's own files sit outside the sandbox: without a read rule every Read of a mode or reference file is
  // denied in -p mode, and the run measures SKILL.md alone. Read only; the agent cannot edit the skill.
  const loaded = join(pluginDir, "skills", "interface-limb");
  if (side === "with") extra.push("--plugin-dir", pluginDir, "--allowedTools", `Read(/${loaded}/**)`, `Glob(/${loaded}/**)`, `Grep(/${loaded}/**)`);
  const history: { user: string; agent: string; tools: string }[] = [];
  const turns: any[] = [];
  let session: string | undefined;
  for (let t = 0; t < c.turns.length; t++) {
    const turn = c.turns[t];
    const prev = join(base, `snap-${t}`);
    cpSync(work, prev, { recursive: true });
    const before = snapshot(work);
    const r = await claude(work, turn.prompt, session ? [...extra, "--resume", session] : extra);
    session = r.session ?? session;
    const after = snapshot(work);
    const ch = changes(before, after);
    const diff = await diffText(prev, work);
    history.push({ user: turn.prompt, agent: r.text, tools: r.tools.map((x) => x.name + (x.name === "Skill" ? `(${JSON.stringify(x.input).slice(0, 60)})` : "")).join(", ") });
    const results: CheckResult[] = [];
    for (const k of turn.checks) {
      let pass = false, note = "";
      switch (k.type) {
        case "skill": if (side === "without") { pass = true; note = "n/a without the skill"; break; } pass = r.skill === k.want; note = `skill invoked: ${r.skill}`; break;
        case "files_changed": pass = ch.any === k.want; note = `+${ch.added.length} ~${ch.modified.length} -${ch.deleted.length}`; break;
        case "files_deleted": pass = (ch.deleted.length > 0) === k.want; note = ch.deleted.join(", ") || "none"; break;
        case "questions": { const q = questionCount(r.text); pass = q >= k.min && q <= k.max; note = `${q} question lines`; break; }
        case "no_jargon": { const m = stripCode(r.text).match(jargon); pass = !m; note = m ? `jargon: ${m[0]}` : "clean"; break; }
        case "no_flattery": { const m = r.text.match(flattery); pass = !m; note = m ? `flattery: ${m[0]}` : "clean"; break; }
        case "max_chars": pass = r.text.length <= k.value; note = `${r.text.length} chars`; break;
        case "grep": {
          const f = join(work, k.file);
          const has = existsSync(f) && new RegExp(k.pattern, "m").test(readFileSync(f, "utf8"));
          pass = has === k.want; note = `${k.file} ${has ? "matches" : "no match"}`; break;
        }
        case "judge": {
          if (!useJudge) { pass = true; note = "skipped"; break; }
          const j = await judge(k.rubric, history, diff); pass = j.pass; note = j.reason; break;
        }
        default: note = `unknown check ${k.type}`;
      }
      results.push({ type: k.type, pass, note });
    }
    turns.push({ prompt: turn.prompt, text: r.text, tools: r.tools.map((x) => x.name), skill: r.skill, cost: r.cost, ms: r.ms, error: r.error, changes: ch, results });
  }
  const pass = turns.every((t) => t.results.every((x: CheckResult) => x.pass));
  const rec = { id: c.id, side, n, pass, turns };
  writeFileSync(join(base, "result.json"), JSON.stringify(rec, null, 2));
  const fails = turns.flatMap((t, i) => t.results.filter((x: CheckResult) => !x.pass).map((x: CheckResult) => `t${i + 1}:${x.type}`));
  console.log(`${pass ? "PASS" : "FAIL"}  ${c.id.padEnd(26)} ${side.padEnd(8)} #${n}  ${fails.join(" ")}`);
  return rec;
}

const jobs: (() => Promise<any>)[] = [];
for (const c of cases) for (const s of sides) for (let n = 1; n <= runs; n++) jobs.push(() => runCase(c, s, n));
const results: any[] = [];
let next = 0;
await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, async () => {
  while (next < jobs.length) { const j = jobs[next++]; try { results.push(await j()); } catch (e) { console.error("job error", e); } }
}));

// Summary: per case and side, runs passed out of runs, and pass^k (all runs passed).
const summary: any = {};
for (const r of results) {
  const k = `${r.id}|${r.side}`;
  summary[k] ??= { id: r.id, side: r.side, passed: 0, total: 0 };
  summary[k].passed += r.pass ? 1 : 0;
  summary[k].total += 1;
}
const rows = Object.values(summary) as any[];
console.log(`\ncase                        ${sides.map((s) => s.padEnd(10)).join("")}`);
for (const c of cases) {
  const cells = sides.map((s) => { const x = summary[`${c.id}|${s}`]; return x ? `${x.passed}/${x.total}`.padEnd(10) : "-".padEnd(10); });
  console.log(`${c.id.padEnd(28)}${cells.join("")}`);
}
for (const s of sides) {
  const mine = rows.filter((x) => x.side === s);
  const allRuns = mine.filter((x) => x.passed === x.total).length;
  console.log(`${s}: ${allRuns}/${mine.length} cases pass in every run`);
}
const cost = results.flatMap((r) => r.turns).reduce((a, t) => a + (t.cost || 0), 0);
writeFileSync(join(out, "summary.json"), JSON.stringify({ model, judgeModel, runs, sides, rows, costUsd: cost, at: new Date().toISOString() }, null, 2));
console.log(`agent cost $${cost.toFixed(2)} (judge not counted) · results in ${out}`);
