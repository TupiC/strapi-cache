#!/usr/bin/env bash
# Adds a "Contributors" section to the GitHub release for $TAG, crediting everyone
# whose work landed since the previous release.
#
# Works however dev was merged into main (merge, squash or rebase): besides commit
# authors it credits the authors of PRs referenced as "#123" in commit messages
# (a squash merge keeps those in its message) and "Co-authored-by" trailers.
#
# Env: REPO (owner/name), TAG (release tag), GH_TOKEN. DRY_RUN=1 prints instead of editing.
set -euo pipefail
: "${REPO:?REPO is required}" "${TAG:?TAG is required}"

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

gh api --paginate "repos/$REPO/releases?per_page=100" \
  --jq '.[] | select(.draft | not) | [.tag_name, .created_at] | @tsv' >"$work/releases"

if ! cut -f1 "$work/releases" | grep -Fxq "$TAG"; then
  echo "Release $TAG not found" >&2
  exit 1
fi
prev_line=$(awk -F'\t' -v tag="$TAG" 'found { print; exit } $1 == tag { found = 1 }' "$work/releases")
if [ -z "$prev_line" ]; then
  echo "No release before $TAG, nothing to compare against"
  exit 0
fi
prev=${prev_line%%	*}
prev_date=${prev_line#*	}
echo "Collecting contributors for $prev...$TAG"

gh api --paginate "repos/$REPO/compare/$prev...$TAG?per_page=100" \
  --jq '.commits[] | {login: .author.login, type: .author.type, message: .commit.message} | @json' \
  >"$work/commits"

is_human() { [ -n "$1" ] && [ "$2" != "Bot" ] && [[ "$1" != *"[bot]" ]]; }

# Commit authors.
jq -r 'select(.login != null) | [.login, .type] | @tsv' "$work/commits" |
  while IFS=$'\t' read -r login type; do
    if is_human "$login" "$type"; then echo "$login"; fi
  done >"$work/logins"

# Authors of merged PRs referenced in commit messages whose work is not already in the
# previous release. Needs full git history (actions/checkout with fetch-depth: 0).
not_in_prev() {
  local sha=$1 merged_at=$2
  if [ -n "$sha" ] && git cat-file -e "$sha^{commit}" 2>/dev/null; then
    if git merge-base --is-ancestor "$sha" "$prev"; then return 1; fi
  else
    [[ "$merged_at" > "$prev_date" ]]
  fi
}
jq -r '.message' "$work/commits" | { grep -oE '#[0-9]+' || true; } | tr -d '#' | sort -un |
  while read -r number; do
    pr=$(gh api "repos/$REPO/pulls/$number" \
      --jq '[.user.login, .user.type, (.merged_at // ""), (.merge_commit_sha // "")] | @tsv' \
      2>/dev/null) || continue
    IFS=$'\t' read -r login type merged_at sha <<<"$pr"
    if [ -n "$merged_at" ] && is_human "$login" "$type" && not_in_prev "$sha" "$merged_at"; then
      echo "$login"
    fi
  done >>"$work/logins"

# Co-authors: GitHub noreply addresses carry the login, other emails are looked up.
jq -r '.message' "$work/commits" |
  sed -nE 's/^[[:space:]]*Co-authored-by:.*<([^>]+)>.*$/\1/Ip' | sort -fu |
  while read -r email; do
    if [[ "$email" =~ ^([0-9]+\+)?([^@]+)@users\.noreply\.github\.com$ ]]; then
      login=${BASH_REMATCH[2]}
      type=User
    else
      found=$(gh api --method GET "repos/$REPO/commits" -f author="$email" -f per_page=1 \
        --jq '.[0].author | [.login, .type] | @tsv' 2>/dev/null) || continue
      IFS=$'\t' read -r login type <<<"$found"
    fi
    if is_human "$login" "$type"; then echo "$login"; fi
  done >>"$work/logins"

logins=$(sort -fu "$work/logins")
if [ -z "$logins" ]; then
  echo "No contributors found"
  exit 0
fi

body=$(gh release view "$TAG" --repo "$REPO" --json body --jq .body)
body=${body%%$'\n\n### Contributors'*}
{
  printf '%s\n\n### Contributors\n\n' "$body"
  printf '%s\n' "$logins" | sed 's/^/* @/'
} >"$work/notes.md"

if [ "${DRY_RUN:-}" = "1" ]; then
  cat "$work/notes.md"
else
  gh release edit "$TAG" --repo "$REPO" --notes-file "$work/notes.md"
  echo "Credited: $(printf '%s' "$logins" | tr '\n' ' ')"
fi
