#!/bin/bash
# Keeps the Status field of the project board in step with the issues.
#
# The status labels lead and the board follows (see AGENTS.md):
#   closed issue              -> Done
#   label `status: in review`   -> In Review
#   label `status: in progress` -> In Progress
#   anything else             -> Todo
#
# Usage:
#   sync-issue-status.sh <issue number>...   update these issues on the board
#   sync-issue-status.sh --all               bring every issue up to date: open
#                                            issues without a status label get
#                                            `status: open`, issues that an open
#                                            pull request closes get `status: in
#                                            review`, then all go on the board
#   sync-issue-status.sh --pr                move the issues a pull request closes
#                                            (reads PR_ACTION, PR_BODY, PR_DRAFT,
#                                            PR_MERGED), then update them
#   sync-issue-status.sh --status-of <state> <label>...
#                                            print the status only (for tests)
#   sync-issue-status.sh --closes            print the issue numbers that the text
#                                            on stdin closes (for tests)
#
# Environment:
#   REPO           owner/name, default the GitHub Actions repository
#   GITHUB_TOKEN   reads issues and changes labels
#   PROJECT_TOKEN  writes the board; without it the board is left alone
#   PROJECT_URL    the board, e.g. https://github.com/users/marc2016/projects/1
#   DRY_RUN=1      print what would happen and change nothing
set -euo pipefail

REPO="${REPO:-${GITHUB_REPOSITORY:-marc2016/Auspex}}"
STATUS_LABELS=("status: open" "status: in progress" "status: in review")

notice() {
  echo "::notice::$*"
  if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then echo "$*" >> "$GITHUB_STEP_SUMMARY"; fi
}

fail() {
  echo "::error::$*" >&2
  exit 1
}

# Calls the repository API with the workflow's own token.
repo_api() {
  GH_TOKEN="${GITHUB_TOKEN:-${GH_TOKEN:-}}" gh api "$@"
}

# Calls the board API with the board owner's token.
board_api() {
  GH_TOKEN="$PROJECT_TOKEN" gh api graphql "$@"
}

# status_of <open|closed> <label>... -> Todo, In Progress, In Review or Done
status_of() {
  local state="$1"; shift
  local labels
  labels=$'\n'"$(printf '%s\n' "$@")"$'\n'
  if [ "$state" = closed ]; then echo "Done"
  elif [[ "$labels" == *$'\nstatus: in review\n'* ]]; then echo "In Review"
  elif [[ "$labels" == *$'\nstatus: in progress\n'* ]]; then echo "In Progress"
  else echo "Todo"
  fi
}

# Prints the issue numbers that the text on stdin closes ("Closes #12" and the
# other closing words GitHub knows), one per line, without repeats.
closed_issues() {
  grep -oiE '\b(close[sd]?|fix(e[sd])?|resolve[sd]?):?[[:space:]]+#[0-9]+\b' \
    | grep -oE '[0-9]+$' | sort -un || true
}

# Normalises an option name for comparison: lower case, no spaces.
norm() { tr -d '[:space:]_-' <<< "$1" | tr '[:upper:]' '[:lower:]'; }

BOARD_READY=""
PROJECT_ID=""
FIELD_ID=""
declare -A OPTION_IDS=()

# Looks up the board, its Status field and the options once. Returns 1 when the
# board is not configured, so that the labels can still be kept.
load_board() {
  if [ -n "$BOARD_READY" ]; then [ "$BOARD_READY" = yes ]; return; fi
  local missing=()
  [ -n "${PROJECT_TOKEN:-}" ] || missing+=("the secret PROJECT_TOKEN")
  [ -n "${PROJECT_URL:-}" ] || missing+=("the variable PROJECT_URL")
  if [ ${#missing[@]} -gt 0 ]; then
    if [ ${#missing[@]} -eq 2 ]; then
      notice "The project board was not updated: ${missing[0]} and ${missing[1]} are not set. See AGENTS.md."
    else
      notice "The project board was not updated: ${missing[0]} is not set. See AGENTS.md."
    fi
    BOARD_READY=no; return 1
  fi

  local kind owner number
  if [[ "$PROJECT_URL" =~ github\.com/(users|orgs)/([^/]+)/projects/([0-9]+) ]]; then
    kind="${BASH_REMATCH[1]}"; owner="${BASH_REMATCH[2]}"; number="${BASH_REMATCH[3]}"
  else
    fail "PROJECT_URL is not the address of a project board: $PROJECT_URL"
  fi
  local root=user; [ "$kind" = orgs ] && root=organization

  local board
  board=$(board_api -f owner="$owner" -F number="$number" -f query="
    query(\$owner: String!, \$number: Int!) {
      $root(login: \$owner) {
        projectV2(number: \$number) {
          id
          field(name: \"Status\") {
            ... on ProjectV2SingleSelectField { id options { id name } }
          }
        }
      }
    }") || fail "Could not read the board $PROJECT_URL; check that PROJECT_TOKEN may read and write it."
  PROJECT_ID=$(jq -r ".data.$root.projectV2.id // empty" <<< "$board")
  FIELD_ID=$(jq -r ".data.$root.projectV2.field.id // empty" <<< "$board")
  [ -n "$PROJECT_ID" ] || fail "The board $PROJECT_URL was not found."
  [ -n "$FIELD_ID" ] || fail "The board has no single-select field named Status."

  local id name wanted
  while IFS=$'\t' read -r id name; do
    OPTION_IDS["$(norm "$name")"]="$id"
  done < <(jq -r ".data.$root.projectV2.field.options[] | [.id, .name] | @tsv" <<< "$board")
  for wanted in "Todo" "In Progress" "In Review" "Done"; do
    [ -n "${OPTION_IDS[$(norm "$wanted")]:-}" ] \
      || fail "The Status field of the board has no option \"$wanted\". Add it to the board."
  done
  BOARD_READY=yes
}

# Puts one issue on the board with the status that its state and labels call for.
sync_issue() {
  local number="$1" issue state node labels=() status
  issue=$(repo_api "repos/$REPO/issues/$number")
  if [ "$(jq -r 'has("pull_request")' <<< "$issue")" = true ]; then return; fi
  state=$(jq -r .state <<< "$issue")
  node=$(jq -r .node_id <<< "$issue")
  mapfile -t labels < <(jq -r '.labels[].name' <<< "$issue")
  status=$(status_of "$state" "${labels[@]}")

  if [ -n "${DRY_RUN:-}" ]; then echo "#$number -> $status (dry run)"; return; fi
  load_board || return 0

  # Adding an issue that is already on the board returns its existing item.
  # The GraphQL variables are meant literally, not as shell expansions.
  local item
  # shellcheck disable=SC2016
  item=$(board_api -f project="$PROJECT_ID" -f content="$node" -f query='
    mutation($project: ID!, $content: ID!) {
      addProjectV2ItemById(input: {projectId: $project, contentId: $content}) { item { id } }
    }' --jq .data.addProjectV2ItemById.item.id)
  # shellcheck disable=SC2016
  board_api -f project="$PROJECT_ID" -f item="$item" -f field="$FIELD_ID" \
    -f option="${OPTION_IDS[$(norm "$status")]}" -f query='
    mutation($project: ID!, $item: ID!, $field: ID!, $option: String!) {
      updateProjectV2ItemFieldValue(input: {projectId: $project, itemId: $item,
        fieldId: $field, value: {singleSelectOptionId: $option}}) { projectV2Item { id } }
    }' > /dev/null
  echo "#$number -> $status"
}

# Gives an open issue exactly one status label: the given one.
set_status_label() {
  local number="$1" wanted="$2" issue label
  issue=$(repo_api "repos/$REPO/issues/$number" 2>/dev/null) || { echo "#$number not found, skipped"; return 1; }
  if [ "$(jq -r 'has("pull_request")' <<< "$issue")" = true ] || [ "$(jq -r .state <<< "$issue")" != open ]; then
    echo "#$number is not an open issue, labels left alone"; return 0
  fi
  local current
  current=$(jq -r '.labels[].name' <<< "$issue")
  for label in "${STATUS_LABELS[@]}"; do
    if [ "$label" != "$wanted" ] && grep -qxF "$label" <<< "$current"; then
      if [ -n "${DRY_RUN:-}" ]; then echo "#$number: remove $label"; else
        repo_api -X DELETE "repos/$REPO/issues/$number/labels/$(jq -rn --arg l "$label" '$l|@uri')" > /dev/null
      fi
    fi
  done
  if ! grep -qxF "$wanted" <<< "$current"; then
    if [ -n "${DRY_RUN:-}" ]; then echo "#$number: add $wanted"; else
      repo_api "repos/$REPO/issues/$number/labels" -f "labels[]=$wanted" > /dev/null
    fi
  fi
}

# Moves the issues that a pull request closes, then updates them on the board.
sync_pull_request() {
  local numbers=() wanted="" n
  mapfile -t numbers < <(printf '%s' "${PR_BODY:-}" | closed_issues)
  if [ ${#numbers[@]} -eq 0 ]; then echo "The pull request closes no issue."; return; fi

  case "${PR_ACTION:-}" in
    opened|reopened|ready_for_review|edited)
      [ "${PR_DRAFT:-false}" = true ] || wanted="status: in review" ;;
    converted_to_draft) wanted="status: in progress" ;;
    closed) [ "${PR_MERGED:-false}" = true ] || wanted="status: in progress" ;;
  esac

  for n in "${numbers[@]}"; do
    if [ -n "$wanted" ]; then set_status_label "$n" "$wanted" || continue; fi
    sync_issue "$n"
  done
}

case "${1:-}" in
  --status-of) shift; status_of "$@" ;;
  --closes) closed_issues ;;
  --pr) sync_pull_request ;;
  --all)
    # Labels first, so that the board below follows the corrected labels.
    for n in $(repo_api "repos/$REPO/issues?state=open&per_page=100" \
        --jq '.[] | select(has("pull_request") | not)
              | select([.labels[].name | startswith("status: ")] | any | not) | .number'); do
      set_status_label "$n" "status: open"
    done
    for n in $(repo_api "repos/$REPO/pulls?state=open&per_page=100" \
        --jq '.[] | select(.draft | not) | .body // ""' | closed_issues); do
      set_status_label "$n" "status: in review" || true
    done
    page=1
    while :; do
      page_json=$(repo_api "repos/$REPO/issues?state=all&per_page=100&page=$page")
      [ "$(jq length <<< "$page_json")" -gt 0 ] || break
      for n in $(jq -r '.[] | select(has("pull_request") | not) | .number' <<< "$page_json"); do
        sync_issue "$n"
      done
      page=$((page + 1))
    done ;;
  ''|-h|--help) sed -n '2,30p' "$0"; exit 1 ;;
  *) for n in "$@"; do sync_issue "$n"; done ;;
esac
