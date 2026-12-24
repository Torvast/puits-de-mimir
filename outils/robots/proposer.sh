#!/usr/bin/env bash
# Un robot propose, il ne publie jamais : ses fichiers vont sur une branche à part, et un ticket invite à les relire.
# Usage : proposer.sh branche "titre du ticket" rapport.md [fichiers…]    SPDX-License-Identifier: CC-BY-SA-4.0
set -euo pipefail
branche=$1 titre=$2 rapport=$3; shift 3
if [ $# -gt 0 ]; then
  git add -- "$@"
  if git diff --cached --quiet; then echo "Rien n'a changé : le robot se tait."; exit 0; fi
  git config user.name 'github-actions[bot]'
  git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  git commit -q -m "$titre"
  git push -q --force origin "HEAD:refs/heads/$branche"
  printf '\n\n**Pour accepter** : [relire et proposer la modification](https://github.com/%s/compare/main...%s?expand=1). Le banc d'"'"'essai se lance tout seul ; rien n'"'"'arrive sur le site avant ta fusion.\n' "$GITHUB_REPOSITORY" "$branche" >> "$rapport"
fi
ticket=$(gh api "repos/$GITHUB_REPOSITORY/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100" | TITRE="$titre" jq -r '[.[] | select(.title == env.TITRE and .pull_request == null)][0].number // empty')
if [ -n "$ticket" ]; then
  gh api -X PATCH "repos/$GITHUB_REPOSITORY/issues/$ticket" -F "body=@$rapport" --jq .html_url
else
  gh api "repos/$GITHUB_REPOSITORY/issues" -f "title=$titre" -F "body=@$rapport" --jq .html_url
fi
