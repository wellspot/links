---
description: Implement one or more GitHub issues of this repository, each delivered as its own pull request
argument-hint: <issue number or URL> [more issues...]
---

Implement the issues below in wellspot/links. AGENTS.md (which CLAUDE.md imports), with the path-scoped rules in
`.claude/rules/`, is the source of truth for the stack, conventions, commands and commit style; this command only adds
how the work is delivered.

Issues: $ARGUMENTS

If no issue was given, ask which one and stop.

**More than one issue**

- Each issue gets its own branch and its own PR. Finish one, through the checks passing and the branch cleaned up,
  before starting the next.
- Do them in the order given, unless one says it depends on another in the list: then that other goes first.
- If an issue needs a change that sits in a PR of this run that is not merged yet, don't stack branches: skip it and
  say so in the reply.
- When an issue stops for a question or a blocker, leave it as the steps below say and go on to the next one. Report
  every issue in the reply.

**Before you start an issue**

- Read the issue with its comments (`gh issue view <N> --comments`). If it is closed, or an open PR already addresses it
  (`gh pr list --search "<N>"`), skip it and say so.
- If the task changes what the page shows, take the "before" screenshots now, before touching the code.

**Keep the context small**

- AGENTS.md is already loaded, through CLAUDE.md: don't read it again. The rules in `.claude/rules/` load only when
  the Read tool opens a file they cover (`cat` or `sed` in Bash skip them), so open with Read the files you are about
  to change.
- Send the output of long commands (`bun run build`, `git push`, which runs the hooks) to a log file outside the repo
  and read only its tail; on a failure, search the log for the failing lines.
- Watch CI with the output discarded (`gh pr checks <N> --watch --fail-fast > /dev/null`), then read the result once
  with `gh pr checks <N>`.
- Ask `gh` for the fields you need (`--json number,title --limit 10`), not full listings.
- Leave `src/components/ui` and `bun.lock` unread unless the task is about them.

**How to work**

- If a detail is ambiguous, pick the reasonable default, say which, and keep going. Stop to ask only before something
  irreversible (production, Lovable settings or secrets, deleting data, rewriting `main`).
- Bug: reproduce it with a failing test first, then fix it.
- Tidy first: if existing code needs restructuring, do it in its own `refactor:` commit before the behaviour change.
- Keep it simple: no abstraction the task doesn't need, no dead code, comments only for a non-obvious why. Leave the
  code you touch a little cleaner without widening the diff.
- Tests in `src/test` for the happy path and the important edge and error cases. While iterating, run only the test
  files you affect (`bunx vitest run <file>`); run the whole suite once before pushing.
- Copy on the page is Brazilian Portuguese, in the voice the page already has; links and labels match
  `wellspot.com.br`. When a change alters what the page shows or where a link goes, update `README.md` if it lists it.
- Whatever you find that is worth doing but outside this task, note it instead of doing it.

**Before opening the PR**

- Run `bun run format`, `bun run lint`, `bun run test` and `bun run build`. Don't run `type-check` by hand right before
  pushing: the pre-push hook runs it with the tests, so fix what it reports.
- Changes to what the page shows: "after" screenshots matching the "before" ones (mobile first, at 390 px, and desktop),
  taken on `bun run dev` with Playwright. Reference each image by its local path in the body file
  (`![Before, mobile](shots/before-mobile.png)`) and pass the same file to `--attach` on `gh pr create`, `gh pr edit`
  or `gh pr comment` (one flag per image), which uploads it and rewrites the path to the uploaded URL. Never commit them.
- Branch `<type>/<short-description>` from an up-to-date `main`; small Conventional Commits.
- Before every push, `git fetch origin && git rebase origin/main`: Lovable commits to `main` directly, so it moves
  often. Resolve conflicts keeping both sides' intent; if a conflict needs a decision about what `main` changed, stop and
  tell me. If the rebase brought in new commits, run `bun run test` again before pushing. Push a branch you already
  pushed with `git push --force-with-lease`, never `--force`, and never rewrite `main`.
- PR in English, title in commit form. Body: Summary, Changes Introduced (by file), Visual Comparison (page changes
  only), Verification/Testing (commands and manual steps), **Before merging**, **Out of scope**, Issue Link
  (`Closes #N`, or why there is none). `.github/pull_request_template.md` has these sections.
- **Before merging**: a checklist of everything a person must do or decide before merge or right after it (set a secret
  in Lovable, check the page in Lovable's preview, review copy), each item with who does it and the exact command or
  screen. Write "Nothing" if there is nothing.
- **Out of scope**: each thing left out or found along the way, with one line on why it can wait. Write "Nothing" if
  there is nothing. Open the PR with these items as text, then link each to an issue while the checks run (next
  bullets), and update the body with `gh pr edit`.
- **Issues for the Out of scope items**: for each one, look for an open issue first. Search
  `gh issue list --state open --search "<keywords>"` with two or three phrasings (the area, the files involved, the
  symptom), and read the likely matches.
  - An open issue already covers it: link that one instead of opening a new one. If you found something it doesn't say
    yet, add a comment there with that and a link to this PR.
  - It partly overlaps an open issue: open a new one about the part that isn't covered, and link the two to each other.
  - Nothing covers it: open one issue (title in commit form, context, the files involved and a link to this PR).
  - A bug someone can see on the page gets one screenshot, cropped to what is wrong, attached with
    `gh issue create --attach '<file>#<alt text>'` right after the steps to reproduce. A bug with nothing to see gets
    the failing output or the test that shows it.
- **Dependencies of each issue you open**: the new issue can't be done until another closes: mark it blocked by that
  one (`gh api repos/{owner}/{repo}/issues/<new>/dependencies/blocked_by -F issue_id=<id>`, the blocker's id from
  `gh api repos/{owner}/{repo}/issues/<blocker> -q .id`), add `on hold`, and say in its body what it waits for. Related
  without blocking: a "Related" line in the body, with each number and one sentence on how they relate. When in doubt,
  it is related.
- **Issue labels**: label every issue you open, using only labels that already exist in the repo (never create one):
  - always `follow-up`;
  - one type: `bug` or `enhancement`;
  - every area that applies: `security`, `performance`, `accessibility`, `best-practice`;
  - for a bug or a risk, one severity: `severity: critical`, `severity: high` or `severity: medium` (leave it off when
    it's lower than medium);
  - `on hold` when it is blocked by an open issue, as above.
- **After the PR is open**: watch the checks, as above, until CI passes. If one fails, fix it and push. Then confirm the
  working tree is clean and the branch has nothing unpushed (`git status`, `git log @{u}..` empty), and
  `git switch main && git pull --ff-only && git branch -D <branch>`. If anything is uncommitted or unpushed, stop and
  tell me instead of deleting. For later review fixes, first check the PR is still open
  (`gh pr view <N> --json state`), then check the branch out again from `origin` and rebase it on `origin/main` before
  pushing; if it was already merged, open a new branch and PR instead.
- After it merges, Lovable picks the change up from `main`; the published page updates when it is published from
  Lovable. Say in Before merging when the change needs that.

**Reply**

In Brazilian Portuguese (the PRs and the issues stay in English). For each issue given: 2 or 3 sentences on the approach
and the choices made, the PR link, then the Before merging list and the Out of scope issues: the ones you opened, with
their labels and what each blocks, is blocked by or relates to, and the open ones you linked instead, each with one line
on why it matches. An issue you skipped or stopped on gets one line saying why. Don't paste the code: it's in the PR.
