#!/usr/bin/env bash
# Repo self-check for interface-limb: versions, frontmatter, links, reference map, evals, script syntax.
# Usage: bash skills/interface-limb/scripts/check.sh   (run from anywhere; exits 1 on any failure)
set -u
here="$(cd "$(dirname "$0")" && pwd)"
skill="$(cd "$here/.." && pwd)"
root="$(cd "$skill/../.." && pwd)"
fail=0
bad() { echo "FAIL  $*"; fail=1; }
ok()  { echo "ok    $*"; }

# 1. manifests: valid JSON, versions agree
pv=$(node -e 'console.log(require(process.argv[1]).version)' "$root/.claude-plugin/plugin.json" 2>/dev/null)
mv=$(node -e 'console.log(require(process.argv[1]).plugins[0].version)' "$root/.claude-plugin/marketplace.json" 2>/dev/null)
av=$(node -e 'console.log(require(process.argv[1]).version)' "$root/plugin.json" 2>/dev/null)
if [ -n "$pv" ] && [ "$pv" = "$mv" ] && [ "$pv" = "$av" ]; then ok "manifest versions agree ($pv)"; else bad "manifest versions differ: .claude-plugin=$pv marketplace=$mv plugin.json=$av"; fi

# 2. SKILL.md frontmatter and size
head -1 "$skill/SKILL.md" | grep -q '^---$' || bad "SKILL.md has no frontmatter"
grep -q '^name: interface-limb$' "$skill/SKILL.md" && ok "frontmatter name" || bad "frontmatter name is not interface-limb"
grep -q '^description:' "$skill/SKILL.md" || bad "frontmatter has no description"
n=$(wc -l < "$skill/SKILL.md" | tr -d ' ')
[ "$n" -le 500 ] && ok "SKILL.md is $n lines (limit 500)" || bad "SKILL.md is $n lines (limit 500)"

# 3. every relative .md link resolves; every reference is reachable from SKILL.md
broken=0
while IFS= read -r f; do
  d=$(dirname "$f")
  while IFS= read -r l; do
    l=${l%%#*}
    [ -z "$l" ] && continue
    [ -e "$d/$l" ] || { bad "broken link in ${f#$root/}: $l"; broken=1; }
  done < <(grep -oE '\]\(([^)#: ]+\.(md|png|html|sh|js))(#[^)]*)?\)' "$f" | sed -E 's/^\]\(//; s/\)$//')
done < <(find "$skill" "$root/README.md" -name '*.md' -not -path '*/node_modules/*')
[ "$broken" = 0 ] && ok "all relative links resolve"
for r in "$skill"/references/*.md "$skill"/modes/*.md; do
  b=$(basename "$(dirname "$r")")/$(basename "$r")
  grep -q "$b" "$skill/SKILL.md" || bad "$b is not linked from SKILL.md"
done
ok "reference map covers references/ and modes/"

# 3b. budgets and house rules: description length, file sizes, no em dash anywhere in the skill or README
desc=$(awk '/^description:/{f=1;next} /^---/{if(f)exit} f' "$skill/SKILL.md" | tr -s ' \n' ' ' | sed 's/^ //')
[ ${#desc} -le 1024 ] && ok "description is ${#desc} characters (limit 1024)" || bad "description is ${#desc} characters (limit 1024)"
for f in "$skill"/modes/*.md; do n=$(wc -l < "$f" | tr -d ' '); [ "$n" -le 160 ] || bad "${f#$root/} is $n lines (limit 160)"; done
n=$(wc -l < "$skill/SKILL.md" | tr -d ' '); [ "$n" -le 160 ] && ok "SKILL.md core is $n lines (limit 160)" || bad "SKILL.md core is $n lines (limit 160)"
dash=$(grep -rl $'\xe2\x80\x94' "$skill" "$root/README.md" --include='*.md' 2>/dev/null | wc -l | tr -d ' ')
[ "$dash" = 0 ] && ok "no em dash in skill docs" || bad "em dash found in $dash file(s): grep -rl $'\\xe2\\x80\\x94' skills README.md"

# 3b2. the other skills and the agents of the plugin: frontmatter, size, links, house rules
for sd in "$root"/skills/*/; do
  sn=$(basename "$sd"); [ "$sn" = interface-limb ] && continue
  sf="$sd/SKILL.md"
  [ -f "$sf" ] || { bad "skills/$sn has no SKILL.md"; continue; }
  grep -q "^name: $sn\$" "$sf" && ok "skill $sn: frontmatter name" || bad "skill $sn: frontmatter name is not $sn"
  sdesc=$(awk '/^description:/{f=1;next} /^---/{if(f)exit} f' "$sf" | tr -s ' \n' ' ' | sed 's/^ //')
  [ -n "$sdesc" ] && [ ${#sdesc} -le 1024 ] && ok "skill $sn: description ${#sdesc} characters" || bad "skill $sn: description missing or over 1024 (${#sdesc})"
  n=$(wc -l < "$sf" | tr -d ' '); [ "$n" -le 160 ] && ok "skill $sn: SKILL.md $n lines" || bad "skill $sn: SKILL.md is $n lines (limit 160)"
  while IFS= read -r f; do
    d=$(dirname "$f")
    while IFS= read -r l; do l=${l%%#*}; [ -z "$l" ] && continue; [ -e "$d/$l" ] || bad "broken link in ${f#$root/}: $l"; done \
      < <(grep -oE '\]\(([^)#: ]+\.(md|png|html|sh|js))(#[^)]*)?\)' "$f" | sed -E 's/^\]\(//; s/\)$//')
  done < <(find "$sd" -name '*.md')
  for r in "$sd"/references/*.md; do [ -f "$r" ] || continue; grep -q "references/$(basename "$r")" "$sf" || bad "skill $sn: $(basename "$r") not linked from SKILL.md"; done
done
for af in "$root"/agents/*.md; do
  [ -f "$af" ] || continue
  an=$(basename "$af" .md)
  head -1 "$af" | grep -q '^---$' && grep -q "^name: $an\$" "$af" && grep -q '^description:' "$af" && ok "agent $an: frontmatter" || bad "agent $an: frontmatter needs ---, name: $an, description"
  grep -qE '^model: (opus|fable)' "$af" && bad "agent $an: pin a cheaper model (sonnet or haiku)"
done
dash2=$(grep -rl $'\xe2\x80\x94' "$root"/skills "$root"/agents --include='*.md' 2>/dev/null | wc -l | tr -d ' ')
[ "$dash2" = 0 ] && ok "no em dash in any skill or agent" || bad "em dash in $dash2 file(s) under skills/ or agents/"

# 3c. the installed copy is the version under test (warning only)
inst="$HOME/.claude/plugins/installed_plugins.json"
if [ -f "$inst" ] && command -v node >/dev/null; then
  isha=$(node -e 'const d=require(process.argv[1]);const k=Object.keys(d.plugins||{}).find(x=>x.startsWith("interface-limb@"));console.log(k?d.plugins[k][0].gitCommitSha||"":"")' "$inst" 2>/dev/null)
  head=$(git -C "$root" rev-parse HEAD 2>/dev/null)
  [ -z "$isha" ] || [ "$isha" = "$head" ] && ok "installed copy matches HEAD or is not installed" || echo "warn  installed plugin is ${isha:0:7}, repo HEAD is ${head:0:7}: bump the version and update the plugin after release"
fi

# 4. behavior evals: every case has a fixture
for c in $(node -e 'for(const c of require(process.argv[1]).cases) console.log(c.fixture)' "$skill/evals/behavior/cases.json" | sort -u); do
  [ -d "$skill/evals/behavior/fixtures/$c" ] && ok "fixture $c" || bad "missing fixture $c"
done

# 4b. held-out cases: their topics must not appear in the skill text, or they stop measuring generalisation
leaks=$(node -e 'for(const c of require(process.argv[1]).cases) if(c.heldout) for(const w of c.leak||[]) console.log(w)' "$skill/evals/behavior/cases.json")
hit=0; while IFS= read -r w; do [ -z "$w" ] && continue
  if grep -rqi -- "$w" "$skill/SKILL.md" "$skill/modes" "$skill/references" "$root/skills/design-audit" "$root/agents"; then bad "held-out topic \"$w\" appears in the skill text"; hit=1; fi
done <<< "$leaks"; [ $hit = 0 ] && ok "held-out topics absent from the skill"

# 5. scripts parse
for s in "$skill"/scripts/*.sh; do bash -n "$s" && ok "bash -n $(basename "$s")" || bad "syntax error in $s"; done
if command -v bun >/dev/null; then
  for s in "$skill"/scripts/*.ts; do bun build --target=bun "$s" >/dev/null 2>&1 && ok "bun build $(basename "$s")" || bad "syntax error in $s"; done
  bun "$skill/scripts/evals.ts" --list >/dev/null 2>&1 && ok "behavior cases parse" || bad "evals/behavior/cases.json does not load"
  bun "$skill/scripts/sources_audit.ts" "$skill/evals/behavior/fixtures/projects" >/dev/null 2>&1 && ok "sources_audit runs on a fixture" || bad "sources_audit failed"
fi
node --check "$skill/scripts/dead_buttons.js" 2>/dev/null && ok "node --check dead_buttons.js" || bad "syntax error in dead_buttons.js"
node --check "$root/demos/build_compare.mjs" 2>/dev/null && ok "node --check build_compare.mjs" || bad "syntax error in build_compare.mjs"

# 6. ds_audit.sh runs on the eval fixtures
bash "$skill/scripts/ds_audit.sh" "$skill/evals/files" >/dev/null 2>&1 && ok "ds_audit.sh runs on evals/files" || bad "ds_audit.sh failed on evals/files"

# 6b. regression probes for the audits and the contrast meter (each guards a miss seen on a real project)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/il_check.XXXXXX")
mkdir -p "$tmp/lib/screens" "$tmp/test"
printf 'abstract final class K {\n  static const s24 = 24.0;\n}\n' > "$tmp/lib/theme.dart"
printf "import 'theme.dart';\nvoid kitConfirm(c) => showDialog(context: c);\nfinal a = EdgeInsets.all(K.s24);\n" > "$tmp/lib/ui.dart"
printf "import '../ui.dart';\nvoid pick(c) => showDialog<int>(context: c);\nfinal b = EdgeInsets.all(K.s24);\nfinal c = EdgeInsets.all(13);\n" > "$tmp/lib/screens/pick.dart"
printf "import 'package:x/screens/pick.dart';\n" > "$tmp/test/pick_test.dart"
out=$(bash "$skill/scripts/ds_audit.sh" "$tmp/lib" 2>&1)
echo "$out" | grep -q 'spacing=K ' && ok "ds_audit finds a single-letter token class" || bad "ds_audit missed the token class K"
echo "$out" | grep -qE '^ +1 screens/pick\.dart$' && ok "ds_audit lists a file that opens its own dialog" || bad "ds_audit did not list screens/pick.dart as a dialog opener"
echo "$out" | grep -qE 'padding \(EdgeInsets\) +1 +2 ' && ok "ds_audit counts literals against K tokens" || bad "ds_audit padding counts are off"
if command -v bun >/dev/null; then
  src=$(bun "$skill/scripts/sources_audit.ts" "$tmp" 2>&1)
  echo "$src" | grep -q 'pick_test.dart' && bad "sources_audit reports a test as a file nobody mentions" || ok "sources_audit leaves tests out of dead code"
  r=$(bun "$skill/scripts/contrast.ts" '#777777' '#ffffff' 2>&1); c=$?
  echo "$r" | grep -q '4.48:1' && [ $c = 1 ] && ok "contrast.ts: #777 on white is 4.48:1 and fails 4.5" || bad "contrast.ts gave: $r (exit $c)"
  r=$(bun "$skill/scripts/contrast.ts" 0x80000000 0xFFFFFFFF --min 3 2>&1); c=$?
  echo "$r" | grep -qE ' 4\.00:1' && [ $c = 0 ] && ok "contrast.ts lays a see-through color over its background" || bad "contrast.ts alpha gave: $r (exit $c)"
else echo "skip  bun not installed: sources_audit and contrast probes not run"; fi
rm -rf "$tmp"

# 7. README badge matches the manifest version
grep -q "badge/version-$pv-" "$root/README.md" && ok "README badge shows $pv" || bad "README version badge is not $pv"

[ "$fail" = 0 ] && echo "ALL OK" || echo "FAILED"
exit $fail
