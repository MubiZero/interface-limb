#!/usr/bin/env bun
// contrast: WCAG 2.x contrast ratio for color pairs, so "the text is readable" is a number, not a glance.
//   bun scripts/contrast.ts <fg> <bg> [<fg> <bg> …] [--min 4.5] [--base <color>]
//   e.g. bun scripts/contrast.ts '#6b7280' '#ffffff'  0xFF3B4047 0xFFFCFBF9  'rgba(0,0,0,.55)' '#f4f2ee'
// Colors: #rgb, #rrggbb, #rrggbbaa (CSS order), 0xAARRGGBB (Flutter Color order), rgb()/rgba().
// A see-through foreground is laid over its background, and a see-through background over --base (default white;
// pass the page or screen color under it, e.g. --base '#0b0d10' for a dark theme), the way the screen draws them.
// Floors (references/standards.md): body text 4.5, large text and icons, borders and focus rings 3.
// Exit code 1 when any pair is under --min (default 4.5), so it can guard a palette in CI.

type RGBA = [number, number, number, number];

function parse(s: string): RGBA {
  const t = s.trim().toLowerCase();
  let m: RegExpMatchArray | null;
  if ((m = t.match(/^0x([0-9a-f]{8})$/))) {
    const v = m[1];
    return [parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16), parseInt(v.slice(6, 8), 16), parseInt(v.slice(0, 2), 16) / 255];
  }
  if ((m = t.match(/^#([0-9a-f]{3})$/))) return [...m[1].split("").map((c) => parseInt(c + c, 16)), 1] as RGBA;
  if ((m = t.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/))) {
    const v = m[1];
    return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16), m[2] ? parseInt(m[2], 16) / 255 : 1];
  }
  if ((m = t.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/))) {
    const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [+m[1], +m[2], +m[3], a];
  }
  throw new Error(`cannot read color "${s}"`);
}

const over = (top: RGBA, under: RGBA): RGBA => {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1) as RGBA;
};
const lum = ([r, g, b]: RGBA) => {
  const ch = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
};
export function ratio(fg: string, bg: string, base = "#ffffff"): number {
  const b = over(parse(bg), parse(base));
  const f = over(parse(fg), b);
  const [hi, lo] = [lum(f), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const opt = (n: string, d: string) => { const i = args.indexOf(`--${n}`); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
  const min = parseFloat(opt("min", "4.5"));
  const base = opt("base", "#ffffff");
  if (args.length < 2 || args.length % 2) {
    console.error("usage: bun scripts/contrast.ts <fg> <bg> [<fg> <bg> …] [--min 4.5] [--base <color>]");
    process.exit(2);
  }
  let low = 0;
  for (let i = 0; i < args.length; i += 2) {
    let r: number;
    try { r = ratio(args[i], args[i + 1], base); } catch (e) { console.error(String((e as Error).message)); process.exit(2); }
    const grade = r >= 7 ? "AAA text" : r >= 4.5 ? "AA text" : r >= 3 ? "large text, icons, borders only" : "fails every floor";
    const flag = r < min ? "LOW " : "ok  ";
    if (r < min) low++;
    console.log(`${flag} ${r.toFixed(2).padStart(5)}:1  ${args[i]} on ${args[i + 1]}  (${grade})`);
  }
  if (low) console.log(`${low} pair(s) under ${min}:1`);
  process.exit(low ? 1 : 0);
}
