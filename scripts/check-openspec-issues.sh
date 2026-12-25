#!/usr/bin/env bash
# Checks that OpenSpec changes and GitHub issues point to each other (see AGENTS.md).
#
#   scripts/check-openspec-issues.sh [--base <ref>] [--body-file <file>] [--offline]
#
# - Every active change in openspec/changes/ names its issue as "Issue: #<n>"
#   (several as "Issue: #<n>, #<m>") in the first ten lines of proposal.md.
# - With --base, the same holds for every change added to openspec/changes/archive/
#   since that ref, and with --body-file the pull request description closes each
#   of their issues ("Closes #<n>", "Fixes #<n>" or "Resolves #<n>").
# - Unless --offline is given, each number is looked up with `gh api` and must be an
#   issue of the repository, not a pull request. Without gh the lookup is skipped.
set -euo pipefail

base=""
body_file=""
online=true
while [ $# -gt 0 ]; do
  case "$1" in
    --base) base="$2"; shift 2 ;;
    --body-file) body_file="$2"; shift 2 ;;
    --offline) online=false; shift ;;
    -h|--help) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "Unknown argument: $1" >&2; exit 2 ;;
  esac
done

cd "$(git rev-parse --show-toplevel)"
changes_dir="openspec/changes"

repo="${GITHUB_REPOSITORY:-}"
if [ -z "$repo" ]; then
  repo="$(git remote get-url origin 2>/dev/null | sed -E 's#^.*github\.com[:/]##; s#\.git$##; s#^.*/git/##')"
fi
if $online && ! command -v gh >/dev/null 2>&1; then
  echo "note: gh is not installed, the issues are not looked up"
  online=false
fi

failures=0
fail() {
  echo "error: $*"
  failures=$((failures + 1))
}

# Prints the issue numbers a change names, one per line.
issues_of() {
  head -n 10 "$1/proposal.md" 2>/dev/null \
    | grep -E '^Issue:' \
    | grep -oE '#[0-9]+' \
    | tr -d '#' \
    | sort -un || true
}

declare -A looked_up=()
check_issue() {
  local change="$1" n="$2" answer
  $online || return 0
  if [ -n "${looked_up[$n]:-}" ]; then
    answer="${looked_up[$n]}"
  else
    if answer="$(gh api "repos/$repo/issues/$n" --jq 'if .pull_request then "pr" else "issue" end' 2>&1)"; then
      :
    elif grep -q 'Not Found' <<<"$answer"; then
      answer="missing"
    else
      echo "note: could not look up #$n ($answer), skipping the lookup"
      online=false
      return 0
    fi
    looked_up[$n]="$answer"
  fi
  case "$answer" in
    issue) ;;
    pr) fail "$change: #$n is a pull request, not an issue" ;;
    *) fail "$change: #$n is not an issue of $repo" ;;
  esac
}

check_change() {
  local dir="$1" change numbers
  change="${dir#"$changes_dir"/}"
  if [ ! -f "$dir/proposal.md" ]; then
    fail "$change: has no proposal.md"
    return 0
  fi
  numbers="$(issues_of "$dir")"
  if [ -z "$numbers" ]; then
    fail "$change: proposal.md names no issue; put \"Issue: #<n>\" in its first ten lines"
    return 0
  fi
  local n before=$failures
  for n in $numbers; do
    check_issue "$change" "$n"
  done
  [ "$failures" -eq "$before" ] || return 0
  echo "ok: $change -> $(sed 's/^/#/' <<<"$numbers" | paste -sd ' ')"
}

# Active changes.
checked=0
for dir in "$changes_dir"/*/; do
  dir="${dir%/}"
  [ -d "$dir" ] || continue
  [ "$(basename "$dir")" = "archive" ] && continue
  check_change "$dir"
  checked=$((checked + 1))
done

# Changes archived since the base.
archived=()
if [ -n "$base" ]; then
  while IFS= read -r dir; do
    [ -n "$dir" ] && archived+=("$dir")
  done < <(git diff --name-only --diff-filter=A "$base"...HEAD -- "$changes_dir/archive/" \
    | cut -d/ -f1-4 | sort -u)
  for dir in "${archived[@]}"; do
    [ -d "$dir" ] || continue
    check_change "$dir"
    checked=$((checked + 1))
  done
fi

# The pull request closes the issues of the changes it archives.
if [ -n "$body_file" ] && [ "${#archived[@]}" -gt 0 ]; then
  for dir in "${archived[@]}"; do
    [ -d "$dir" ] || continue
    for n in $(issues_of "$dir"); do
      if ! grep -qiE "\b(close[sd]?|fix(e[sd])?|resolve[sd]?):?[[:space:]]+#$n\b" "$body_file"; then
        fail "${dir#"$changes_dir"/}: the pull request description does not say \"Closes #$n\""
      fi
    done
  done
fi

echo "$checked change(s) checked."
if [ "$failures" -gt 0 ]; then
  echo "$failures problem(s). See \"Issues and OpenSpec\" in AGENTS.md."
  exit 1
fi
