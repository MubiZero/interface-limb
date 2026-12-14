#!/usr/bin/env bash
# ds_audit.sh — how well a codebase keeps to its design system.
#
# Usage: bash ds_audit.sh <src-dir> [<src-dir>…]
#   e.g. bash ds_audit.sh apps/staff/lib apps/guest/lib packages/core/lib
#        bash ds_audit.sh src
#
# For each directory it counts literal values (colors, font sizes, weights, paddings, gaps, radii,
# durations) against uses of tokens, and which files open dialogs / sheets / pages themselves. It
# detects Flutter (.dart) and web (.ts/.tsx/.js/.jsx/.vue/.svelte/.css/.scss/.html) by the files it
# finds. Generated localization files are skipped. Plain grep, works with the bash and grep that ship
# with macOS and Linux. The numbers are a symptom map, not a grade: confirm by looking at screens.
#
# Token names it recognizes (Flutter class names are detected per directory; see TOKEN_* below):
#   Flutter: any class used inside EdgeInsets / radius / duration (K.s24, Space.md, Tk.r2…),
#            Theme/text roles (text.titleLarge…), scheme./colors. lookups
#   Web:     var(--…), theme() / tailwind scale classes (p-4, gap-2, rounded-lg, text-sm, duration-200)
#
# Token files (the files that define the scale: the detected token classes, theme/tokens/palette/colors
# files, or TOKEN_FILES="a.dart b.css") hold literals by design: they are listed and left out of the counts.

set -u
[ $# -ge 1 ] || { echo "usage: bash ds_audit.sh <src-dir> [<src-dir>…]" >&2; exit 2; }

EXF=$(mktemp "${TMPDIR:-/tmp}/ds_audit.XXXXXX")
trap 'rm -f "$EXF"' EXIT

# Token class names for Flutter: TOKEN_SPACE=Gaps TOKEN_RADII=Corners TOKEN_MOTION=Durations bash ds_audit.sh lib
# overrides them; otherwise each directory is searched for the class its code actually uses (the most common
# `X.` inside EdgeInsets / BorderRadius.circular / duration:), so another project's names are found too,
# single-letter ones (`K.s24`) included.
CLS='[A-Z][A-Za-z0-9]*'
detect() { # detect <dir> <regex for the call that holds the token>: the most common Class. inside those calls
  grep -rEho --include='*.dart' "$2" "$1" 2>/dev/null \
    | grep -Eo "\\b$CLS\\.[a-z][A-Za-z0-9]*" | cut -d. -f1 \
    | grep -vE '^(EdgeInsets|EdgeInsetsDirectional|BorderRadius|Radius|Duration|Colors|Icons|Theme|MediaQuery|Curves)$' \
    | sort | uniq -c | sort -rn | awk 'NR==1{print $2}'
}

count_files() { # number of matching lines, skipping l10n/generated dirs and the token files
  local re=$1 dir=$2; shift 2
  local inc=()
  for g in "$@"; do inc+=(--include="$g"); done
  grep -rE "${inc[@]}" "$re" "$dir" 2>/dev/null \
    | grep -vE '/(l10n|generated|gen|build|node_modules|\.dart_tool)/|\.g\.dart:|\.freezed\.dart:' \
    | { if [ -s "$EXF" ]; then grep -vF -f "$EXF"; else cat; fi; } \
    | wc -l | tr -d ' '
}
by_file() { # by_file <regex> <dir> <limit> <include-globs…>: "count file" per file, most first
  local re=$1 dir=$2 lim=$3; shift 3
  local inc=()
  for g in "$@"; do inc+=(--include="$g"); done
  grep -rEc "${inc[@]}" "$re" "$dir" 2>/dev/null \
    | grep -vE '/(l10n|generated|gen|build|node_modules|\.dart_tool)/|\.g\.dart:|\.freezed\.dart:|:0$' \
    | { if [ -s "$EXF" ]; then grep -vF -f "$EXF"; else cat; fi; } \
    | awk -F: -v d="$dir/" '{f=$1; if (index(f, d) == 1) f = substr(f, length(d) + 1); print $NF, f}' | sort -rn | head -n "$lim"
}
pct() { # pct <literal> <token>
  local l=$1 t=$2 s=$(( $1 + $2 ))
  if [ "$s" -eq 0 ]; then echo "  -"; else echo "$(( l * 100 / s ))%"; fi
}
row() { printf '  %-34s %7s %7s %6s\n' "$1" "$2" "$3" "$4"; }
list() { # list <title> <lines>: indented list, or "none"
  if [ -z "$2" ]; then echo "  $1: none"; else echo "  $1:"; echo "$2" | sed 's/^/    /'; fi
}
token_files() { # token_files <dir> <class…>: files that define the scale, one per line
  local dir=$1; shift
  {
    for c in "$@"; do
      [ -n "$c" ] && grep -rlE --include='*.dart' "^(abstract |final |sealed |base )*(final )?class $c\\b" "$dir" 2>/dev/null
    done
    find "$dir" -type f \( -iname 'theme.*' -o -iname 'tokens.*' -o -iname '*_tokens.*' -o -iname 'design_tokens.*' \
      -o -iname 'palette.*' -o -iname 'colors.*' -o -iname 'colours.*' -o -iname 'variables.*' \) \
      ! -path '*/node_modules/*' ! -path '*/build/*' 2>/dev/null
    for f in ${TOKEN_FILES:-}; do [ -f "$f" ] && echo "$f"; [ -f "$dir/$f" ] && echo "$dir/$f"; done
  } | sort -u
}

for dir in "$@"; do
  [ -d "$dir" ] || { echo "skip $dir (not a directory)"; continue; }
  dir=${dir%/}
  ndart=$(find "$dir" -name '*.dart' ! -path '*/l10n/*' ! -name '*.g.dart' 2>/dev/null | wc -l | tr -d ' ')
  nweb=$(find "$dir" \( -name '*.tsx' -o -name '*.ts' -o -name '*.jsx' -o -name '*.js' -o -name '*.vue' -o -name '*.svelte' -o -name '*.css' -o -name '*.scss' -o -name '*.html' -o -name '*.tmpl' -o -name '*.gohtml' \) ! -path '*/node_modules/*' ! -path '*/build/*' ! -path '*/dist/*' 2>/dev/null | wc -l | tr -d ' ')
  echo
  echo "== $dir  (dart files: $ndart, web files: $nweb)"

  sp=""; ra=""; mo=""
  if [ "$ndart" -gt 0 ]; then
    sp=${TOKEN_SPACE:-$(detect "$dir" 'EdgeInsets(Directional)?\.[a-zA-Z]+\([^)]*')}
    ra=${TOKEN_RADII:-$(detect "$dir" "([Rr]adius: *|Radius\\.circular\\( *|BorderRadius\\.circular\\( *)$CLS\\.[a-z][A-Za-z0-9]*")}
    mo=${TOKEN_MOTION:-$(detect "$dir" "(duration|reverseDuration): *$CLS\\.[a-z][A-Za-z0-9]*")}
  fi
  tf=$(token_files "$dir" "$sp" "$ra" "$mo")
  if [ -n "$tf" ]; then echo "$tf" | sed 's/$/:/' > "$EXF"; else : > "$EXF"; fi
  list "token files (define the scale, left out of the counts below; read them apart)" "$(echo "$tf" | sed "s#^$dir/##" | grep -v '^$')"
  row "" "literal" "token" "lit%"

  if [ "$ndart" -gt 0 ]; then
    D='*.dart'
    TOKEN_SPACE_RE="${sp:-__none__}\."; TOKEN_RADII_RE="${ra:-__none__}\."; TOKEN_MOTION_RE="${mo:-__none__}\."
    echo "  token classes: spacing=${sp:-none found} radius=${ra:-none found} motion=${mo:-none found}  (override: TOKEN_SPACE=… TOKEN_RADII=… TOKEN_MOTION=…)"
    l=$(count_files 'EdgeInsets\.[a-zA-Z]*\(([^)]*[(:, ])?[0-9]+(\.[0-9]+)?[,)]' "$dir" "$D"); t=$(count_files "EdgeInsets\.[a-zA-Z]*\([^)]*\\b$TOKEN_SPACE_RE" "$dir" "$D"); row "padding (EdgeInsets)" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files 'SizedBox\((height|width): *[0-9]' "$dir" "$D");  t=$(count_files "SizedBox\((height|width): *$TOKEN_SPACE_RE" "$dir" "$D"); row "gaps (SizedBox)" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files '(BorderRadius|Radius)\.circular\( *[0-9]' "$dir" "$D");    t=$(count_files "(Radius\\.circular\\( *|[Rr]adius: *|BorderRadius\\.all\\( *)$TOKEN_RADII_RE" "$dir" "$D"); row "radius" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files '(duration|reverseDuration): *(const )?Duration\((milliseconds|seconds): *[0-9]' "$dir" "$D");     t=$(count_files "(duration|reverseDuration|Duration): *$TOKEN_MOTION_RE|context\\.motion\\(" "$dir" "$D"); row "animation durations" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files 'Color\(0x' "$dir" "$D"); l2=$(count_files 'Colors\.(red|green|blue|orange|amber|grey|black|white|yellow|purple|teal|pink|indigo|brown|cyan|lime)' "$dir" "$D")
    t=$(count_files '(scheme|colorScheme|colors)\.[a-z]' "$dir" "$D"); row "colors (literal / theme lookups)" "$(( l + l2 ))" "$t" "$(pct $(( l + l2 )) "$t")"
    [ "$t" -eq 0 ] && [ $(( l + l2 )) -gt 0 ] && echo "  (no scheme./colors. lookups recognized: the palette is read another way; judge colors by the files below)"
    l=$(count_files 'fontSize: *[0-9]' "$dir" "$D"); t=$(count_files 'text(Theme)?\.(display|headline|title|body|label)(Large|Medium|Small)' "$dir" "$D"); row "font size (literal / text roles)" "$l" "$t" "$(pct "$l" "$t")"
    echo "  type-role overrides (copyWith on a role): $(count_files 'text(Theme)?\.[a-zA-Z]+\??\.copyWith' "$dir" "$D")"
    printf '  weights in use:'; grep -rEho --include='*.dart' 'FontWeight\.w[0-9]+' "$dir" 2>/dev/null | sort | uniq -c | sort -rn | awk '{printf " %s×%s", $2, $1}'; echo
    echo "  button style overrides (styleFrom): $(count_files '(Filled|Outlined|Text|Elevated|Icon)Button\.styleFrom' "$dir" "$D")"
    list "literal colors outside token files, by file" "$(by_file 'Color\(0x' "$dir" 6 "$D")"
    list "literal sizes outside token files, by file (padding, gaps, radii)" "$(by_file 'EdgeInsets\.[a-zA-Z]*\(([^)]*[(:, ])?[0-9]+(\.[0-9]+)?[,)]|SizedBox\((height|width): *[0-9]|Radius\.circular\( *[0-9]' "$dir" 6 "$D")"
    echo "  surfaces opened: dialogs $(count_files 'show(General)?Dialog[<(]|showCupertino(Dialog|ModalPopup)[<(]' "$dir" "$D"), sheets $(count_files 'show(App|ModalBottom|Bottom)Sheet[<(]' "$dir" "$D"), pushed pages $(count_files 'Navigator\.(of\([a-z]+\)\.)?push' "$dir" "$D"), confirms $(count_files 'confirm[A-Z]\w*\(' "$dir" "$D")"
    list "files that open dialogs or sheets themselves (compare with where the project says they live)" "$(by_file 'show(General)?Dialog[<(]|showCupertino(Dialog|ModalPopup)[<(]|show(App|ModalBottom|Bottom)Sheet[<(]' "$dir" 12 "$D")"
  fi

  if [ "$nweb" -gt 0 ]; then
    W1='*.tsx'; W2='*.ts'; W3='*.jsx'; W4='*.js'; W5='*.vue'; W6='*.svelte'; W7='*.css'; W8='*.scss'; W9='*.html'; W10='*.tmpl'; W11='*.gohtml'
    all=("$W1" "$W2" "$W3" "$W4" "$W5" "$W6" "$W7" "$W8" "$W9" "$W10" "$W11")
    l=$(count_files '#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(' "$dir" "${all[@]}"); t=$(count_files 'var\(--' "$dir" "${all[@]}"); row "colors (hex/rgb vs var(--))" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files '\[[0-9.]+(px|rem)\]' "$dir" "${all[@]}"); t=$(count_files '\b(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|gap|space-[xy])-[0-9]+\b' "$dir" "${all[@]}"); row "tailwind arbitrary vs scale (space)" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files '(padding|margin|gap)(-[a-z]+)?: *[0-9.]+px' "$dir" "${all[@]}"); row "css px spacing (padding/margin/gap)" "$l" "" ""
    l=$(count_files 'font-size: *[0-9.]+(px|rem)|text-\[[0-9]' "$dir" "${all[@]}"); t=$(count_files '\btext-(xs|sm|base|lg|xl|[2-9]xl)\b' "$dir" "${all[@]}"); row "font size (literal vs scale)" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files 'border-radius: *[0-9.]+px|rounded-\[' "$dir" "${all[@]}"); t=$(count_files '\brounded(-(sm|md|lg|xl|2xl|3xl|full))?\b' "$dir" "${all[@]}"); row "radius (literal vs scale)" "$l" "$t" "$(pct "$l" "$t")"
    l=$(count_files '(transition|animation)[^;]*[0-9]+m?s|duration-\[' "$dir" "${all[@]}"); row "literal durations" "$l" "" ""
    printf '  weights in use:'; grep -rEho --include='*.css' --include='*.scss' --include='*.tsx' --include='*.jsx' --include='*.vue' 'font-weight: *[0-9]+|font-(thin|light|normal|medium|semibold|bold|extrabold|black)\b|font-\[[0-9]+\]' "$dir" 2>/dev/null | sed 's/font-weight: *//' | sort | uniq -c | sort -rn | awk '{printf " %s×%s", $2, $1}'; echo
    echo "  inline style objects: $(count_files 'style=\{\{' "$dir" "${all[@]}")"
    list "literal colors outside token files, by file" "$(by_file '#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(' "$dir" 6 "${all[@]}")"
    echo "  surfaces: <Dialog/Modal/Sheet/Drawer> $(count_files '<(Dialog|Modal|Sheet|Drawer|AlertDialog)\b' "$dir" "${all[@]}"), <dialog>/showModal $(count_files '<dialog\b|\.showModal\(' "$dir" "${all[@]}"), confirm/alert/prompt $(count_files '\b(window\.)?(confirm|alert|prompt)\(' "$dir" "${all[@]}")"
    list "files that open dialogs themselves (compare with where the project says they live)" "$(by_file '<(Dialog|Modal|Sheet|Drawer|AlertDialog)\b|<dialog\b|\.showModal\(|\b(window\.)?(confirm|alert|prompt)\(' "$dir" 12 "${all[@]}")"
  fi
done
echo
echo "Read: lit% under ~10 is healthy; 20+ means the scale lacks values or the tokens are not found."
echo "Token classes say 'none found' while the code clearly uses a scale: pass TOKEN_SPACE=… and run again."
echo "Many role overrides or >3 weights: fix the type scale, then remove the patches."
echo "Files that open surfaces themselves: read the project's own rule (AGENTS.md, README, the kit) for where"
echo "dialogs live; every file outside that place is a bypass to confirm by hand, never 'no duplicates' unread."
echo "Surfaces far above the number of distinct jobs: duplicate dialogs; see references/design-system.md §4."
