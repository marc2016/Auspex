#!/bin/bash
# Tests the parts of sync-issue-status.sh that need no GitHub access.
set -euo pipefail
script="$(dirname "$0")/sync-issue-status.sh"
failures=0

check() {
  local name="$1" expected="$2" actual="$3"
  if [ "$expected" = "$actual" ]; then echo "ok   $name"
  else echo "FAIL $name: expected '$expected', got '$actual'"; failures=$((failures + 1)); fi
}

check "open issue is Todo" "Todo" "$("$script" --status-of open "status: open" "area: views")"
check "no status label is Todo" "Todo" "$("$script" --status-of open "bug")"
check "in progress" "In Progress" "$("$script" --status-of open "status: in progress")"
check "review wins over progress" "In Review" "$("$script" --status-of open "status: in progress" "status: in review")"
check "closed is Done" "Done" "$("$script" --status-of closed "status: in review")"
check "similar label is not a status" "Todo" "$("$script" --status-of open "status: in progress later")"

closes() { printf '%s' "$1" | "$script" --closes | tr '\n' ' ' | sed 's/ $//'; }
check "closes" "35" "$(closes 'Closes #35')"
check "closing words" "7 12 35" "$(closes $'Fixes: #12\nresolved #7 and closes #35, closes #35')"
check "plain mention" "" "$(closes 'See #35 and #36')"
check "word inside another word" "" "$(closes 'enclosed #5, prefixes #6')"

[ "$failures" -eq 0 ] || { echo "$failures failed"; exit 1; }
