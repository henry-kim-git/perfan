---
name: release
description: Bump the version and open the release PR into main, from develop or from a hotfix branch.
disable-model-invocation: true
---

# Release

Write everything the user sees in Korean: replies, AskUserQuestion text, review findings, PR title and body. Never merge, never force-push, never create tags or releases by hand (`deploy.yml` does that after the merge).

The version lives only in the root `package.json`. Feature branches never change it.

## 1. Collect (one Bash call)

```bash
branch=$(git branch --show-current); echo "branch=$branch"; git status --short
git fetch -q --prune --tags origin
git rev-list --left-right --count "origin/$branch...HEAD" 2>/dev/null
echo "version main=$(git show origin/main:package.json | node -p 'JSON.parse(require("fs").readFileSync(0)).version') here=$(node -p 'require("./package.json").version')"
tag=$(git tag --list 'v*' --sort=-v:refname | head -1); echo "last tag=$tag"
git log "${tag:-origin/main}..HEAD" --no-merges --format='### %h %s%n%b'
gh pr list --base main --head "$branch" --state open --json url,title,body
```

The branch decides the mode: `develop` is a release, `hotfix/*` is a hotfix. Anything else: say so and stop.

## 2a. Release checks (develop)

Stop with the reason if any of these fails.

- No uncommitted changes, and `rev-list` prints `0 0`.
- `gh run list --workflow deploy.yml --commit "$(git rev-parse HEAD)" --json status,conclusion,url` has a run that completed with `success`. Still running or missing: say so and stop.
- `git log --no-merges origin/develop..origin/main --oneline` prints nothing. Otherwise a hotfix is missing from develop: tell the user to merge `origin/main` into develop, push, and run `/release` again.

Don't review the code again: every change was reviewed in its own PR.

## 2b. Hotfix checks (hotfix/*)

- No uncommitted changes, and `git merge-base --is-ancestor origin/main HEAD` succeeds. Otherwise ask to commit, or to merge `origin/main` first.
- Run the `code-review` skill once with args `medium origin/main...HEAD`. Also check the diff for secrets or private content: the repo is public. Report findings and ask whether to fix or continue.

## 3. Choose the version

If `here` is already higher than `main`, don't bump again: keep `here`. Otherwise bump, even when a release PR is open.

Otherwise recommend one from the commits since the last tag. A hotfix is `patch`.

| Level | When |
| --- | --- |
| major | The site's structure or design changes substantially |
| minor | A feature visitors or the admin can use is added |
| patch | Fixes, internal cleanup, configuration, docs |

## 4. Approve (one AskUserQuestion)

Put all of this verbatim inside the `question` field, because the dialog can hide text printed before it:

- current version → new version, and why that level
- PR title (`vX.Y.Z`) and body
- "머지하면 develop DB가 운영 상태로 초기화되고 develop에서 입력한 실험 데이터는 사라집니다" (say this for a hotfix too)

Options: the recommended version, the other two, "취소". When the version is kept, the options are only "이대로 진행" and "취소". If the chosen level differs from the recommendation, use that version in the title and body.

Body, at most 30 lines:

```
## 변경 사항
3-8 bullets on behavior since the last release, grouped by user-visible first.

## 직접 확인
At most 5: where to look on the develop site and what should happen.
```

State only what the commits support. No secrets, server addresses, or AI attribution lines.

## 5. Publish (one Bash call)

When the version is kept, drop only the `npm run bump`, `git add` and `git commit` lines.

```bash
npm run bump -- <major|minor|patch> &&
version=$(node -p 'require("./package.json").version') &&
git add package.json package-lock.json &&
git commit -q -m "chore(release): v$version" &&
git push -u origin HEAD &&
gh pr create --base main --title "v$version" --body-file - <<'BODY'
<body>
BODY
```

With an open release PR, push and run `gh pr edit` with the same title and body instead.

## 6. CI and hand-off (one Bash call, timeout 600000)

```bash
gh pr checks --watch --fail-fast
```

- "no checks reported" right after the push: run it once more.
- On failure, read `gh run view <run-id> --log-failed` and report the failed job and key lines. Don't fix anything.

Report the PR URL and CI result, then tell the user:

- Merge with **Create a merge commit**. Squash or rebase makes the next release conflict.
- After the merge, `deploy.yml` deploys production, creates the tag and release, and resets the develop DB.
- Hotfix only: after the merge, bring it into develop with `git switch develop && git pull && git merge origin/main && git push`. If `package.json` conflicts, keep the higher version. If the develop DB reset was skipped because of migrations, run the `Reset develop DB` workflow once the develop deploy succeeds.
