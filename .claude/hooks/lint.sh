#!/bin/bash
# PostToolUse (Write|Edit): 編集されたファイルだけを lint し、違反があれば Claude に差し戻す
file=$(jq -r '.tool_response.filePath // .tool_input.file_path // empty')
root=${CLAUDE_PROJECT_DIR:-$(pwd)}

[[ -f $file && $file == "$root"/* ]] || exit 0
cd "$root" || exit 0
rel=${file#"$root"/}

status=0
run() {
  local out
  out=$(pnpm exec "$@" 2>&1) || { printf '%s\n' "$out" >&2; status=2; }
}

case $rel in
  node_modules/* | dist/* | .astro/*) ;;
  src/content/*.md) run textlint "$rel" ;;
  *.astro)
    run biome check --no-errors-on-unmatched "$rel"
    run markuplint "$rel"
    ;;
  *.ts | *.tsx | *.js | *.mjs | *.cjs | *.json | *.jsonc | *.css)
    run biome check --no-errors-on-unmatched "$rel"
    ;;
esac

# exit 2 で stderr の内容が Claude に渡る
exit $status
