#!/bin/bash
# 変更されたファイルだけを lint し、違反があれば Claude に差し戻す
# - PostToolUse (Write|Edit): 編集されたファイル
# - Stop: 未コミットの変更ファイルすべて (Bash 経由の編集も拾う)
input=$(cat)
root=${CLAUDE_PROJECT_DIR:-$(pwd)}
cd "$root" || exit 0

text=() biome=() markup=()
add() {
  [[ -f $1 ]] || return
  case $1 in
    node_modules/* | dist/* | .astro/*) ;;
    src/content/*.md) text+=("$1") ;;
    *.astro) biome+=("$1") markup+=("$1") ;;
    *.ts | *.tsx | *.json) biome+=("$1") ;;
  esac
}

if [[ $(jq -r '.hook_event_name' <<<"$input") == Stop ]]; then
  # 直せない違反で終了できなくなるのを防ぐため、差し戻しは 1 回だけにする
  [[ $(jq -r '.stop_hook_active' <<<"$input") == true ]] && exit 0
  while IFS= read -r -d '' file; do
    add "$file"
  done < <(
    git diff HEAD --name-only --diff-filter=d -z
    git ls-files --others --exclude-standard -z
  )
else
  file=$(jq -r '.tool_response.filePath // .tool_input.file_path // empty' <<<"$input")
  [[ $file == "$root"/* ]] || exit 0
  add "${file#"$root"/}"
fi

status=0
run() {
  local out
  out=$(pnpm exec "$@" 2>&1) || { printf '%s\n' "$out" >&2; status=2; }
}

((${#text[@]})) && run textlint "${text[@]}"
((${#biome[@]})) && run biome check --no-errors-on-unmatched "${biome[@]}"
((${#markup[@]})) && run markuplint "${markup[@]}"

# exit 2 で stderr の内容が Claude に渡る
exit $status
