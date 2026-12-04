---
description: Review a Dependabot pull request, fix what the update breaks, and give a merge verdict
argument-hint: <PR number or URL> [more PRs...]
---

Review the Dependabot pull requests below in wellspot/links as a senior engineer would: what changes, what it can
break, what it fixes. AGENTS.md (which CLAUDE.md imports), with the path-scoped rules in `.claude/rules/`, is the
source of truth for the stack, conventions, commands and commit style; this command only adds how a dependency update
is reviewed.

Pull requests: $ARGUMENTS

If none was given, list the open ones
(`gh pr list --author app/dependabot --state open --json number,title,headRefName`), and stop to ask which.

**More than one PR**

- Review them one at a time, in the order given, each through its verdict before the next.
- Two PRs that touch the same package (a group and a separate major, say) are reviewed together: say how they interact
  and which should merge first.

**Before you start a PR**

- Check it is open and by Dependabot:
  `gh pr view <N> --json state,author,title,headRefName,baseRefName,mergeable,body,labels`. If it is closed, merged, or
  not Dependabot's, skip it and say so.
- Read the conversation (`gh pr view <N> --json comments,reviews`) for anything Dependabot or a person already said.

**Keep the context small**

- AGENTS.md is already loaded, through CLAUDE.md: don't read it again. Open with Read the files you are about to change,
  so the rules in `.claude/rules/` load.
- Read the manifest diff, not the whole lockfile: `gh pr diff <N> -- package.json`. For what resolved, ask bun
  (`bun pm ls --all | grep <pkg>`, `bun why <pkg>`) instead of reading `bun.lock`.
- Send the output of long commands (`bun install`, `bun run build`, `git push`) to a log file in the scratchpad and read
  only its tail. On a failure, search the log for the failing lines.
- Watch CI with the output discarded (`gh pr checks <N> --watch --fail-fast > /dev/null`), then read the result once
  with `gh pr checks <N>`.
- Release notes and changelogs: read the sections between the old and the new version, not the whole file.

**1. What changes**

- For every package bumped: old version, new version, the kind of jump (major, minor, patch, or a 0.x minor, which is
  as good as a major), and whether it is a direct dependency, a dev dependency, or only transitive. A grouped PR
  (`bun-minor-and-patch` in `.github/dependabot.yml`) lists them all in its body.
- Where each one is used: search `src` and the config files (`vite.config.ts`, `vitest.config.ts`, `eslint.config.js`,
  `tsconfig.json`, `components.json`) for its imports, CLI calls and config. Many Radix packages back shadcn primitives
  the page doesn't render: say so, since their risk is only the build.
- A GitHub Actions update: read the workflows that use the action and what its new major changes (inputs, runtime,
  permissions).

**2. Breaking changes and risks**

Read the release notes or changelog of every version crossed. Look for, and check against the code that uses it:

- removed or renamed APIs, changed signatures or defaults, new deprecations (and whether the code calls them);
- peer dependency ranges (React 19, TypeScript, ESLint), engine requirements, ESM-only switches;
- build or runtime regressions: a changed default, a new bundler warning, a different output.

What this repository is sensitive to, beyond the generic:

- **Lovable's build**: `@lovable.dev/vite-tanstack-config` decides the plugins and the versions of Vite, TanStack Start
  and nitro it works with. Dependabot ignores those (`.github/dependabot.yml`); a PR that moves them anyway, directly or
  through a peer, is REQUIRES MANUAL INVESTIGATION unless `bun run build` and Lovable's preview both pass.
- **The Worker runtime**: the build targets Cloudflare Workers. A package that starts needing Node built-ins at runtime
  breaks the deployed page even when `vite build` passes: check the release notes for it.
- **Tracking**: anything that changes routing or `<head>` (TanStack Router) can change when page views fire; run
  `src/test/analytics.test.ts` and `index-links.test.tsx`, and check `__root.tsx`'s navigation subscription still
  exists.
- **Tailwind, Radix, lucide-react**: they change what the page looks like; compare the page on `bun run dev` at mobile
  and desktop widths.
- **Security**: for a security update, read the advisory and confirm the vulnerable path is the one fixed.

**3. Run it**

On the PR branch (`gh pr checkout <N>`), with a clean `bun install --frozen-lockfile`: `bun run format:check`,
`bun run lint`, `bun run type-check`, `bun run test`, `bun run build`. When a change is visible, check the page on
`bun run dev`.

**4. Issues it fixes or relates to**

- Search the open issues for every package name and for the symptoms its release notes say were fixed
  (`gh issue list --state open --search "<keywords>" --json number,title,labels`), and the code for notes that wait on
  an update (`grep -rn "drop this once\|until .* supports\|workaround" src .github`).
- An issue the update resolves: confirm it, then append `Closes #N` to the PR body without rewriting Dependabot's text
  (`gh api -X PATCH repos/{owner}/{repo}/pulls/<N> -f body="$(gh pr view <N> --json body -q .body)"$'\n\nCloses #N'`),
  and put it in the fix commit's message too, since Dependabot rewrites the body.
- Related but not resolved: mention it in the review comment, and comment on the issue with one line on what this
  update changes for it.

**5. Fix and commit (only when the verdict will be MERGE)**

- If something breaks and the fix is safe and in scope (a renamed import, a changed option, a stricter type), fix it on
  the PR branch. A fix that changes behaviour or a rewrite is not "safe": that is REQUIRES MANUAL INVESTIGATION, with an
  issue for the work.
- Commit in Conventional Commits, scoped to what broke (`fix(deps): …`), with `Closes #N` for an issue it resolves.
- Before pushing, check the PR is still open; then `git fetch origin && git rebase origin/main` if `main` moved, tests
  again if it brought commits, and push with `--force-with-lease` only if you rebased. While the branch has only
  Dependabot's commits, prefer commenting `@dependabot rebase` to rebasing by hand.
- Verdict DO NOT MERGE: commit nothing, and leave the branch as it was.

**6. Comments on the PR**

In English, posted with `gh pr comment <N> --body-file <file>` (write the file in the scratchpad): one comment per
breaking change or risk that matters, with the evidence; the fixes you committed, each with why and the commit; missing
test coverage, as a suggestion. Then a final comment, the review summary:

```markdown
## Dependency review

**Verdict: MERGE | DO NOT MERGE | REQUIRES MANUAL INVESTIGATION**

| Package | From | To  | Jump | Used in | Risk |
| ------- | ---- | --- | ---- | ------- | ---- |

### Breaking changes and risks

### Fixes applied

### Verification (commands run and results; CI)

### Issues (closed / related)

### Before merging (who does what, or "Nothing")
```

- **MERGE**: every check passes (local runs and CI), no unresolved breaking change.
- **DO NOT MERGE**: a breaking change you can't fix safely, a regression, a security problem the update introduces.
  Say what would make it mergeable, but don't send `@dependabot` commands other than `rebase` yourself.
- **REQUIRES MANUAL INVESTIGATION**: what you couldn't verify (the deployed Worker, a visual change, Lovable's preview).
  List exactly what a person must check.

Never merge, approve or close the PR yourself: the verdict is a recommendation.

**Follow-ups**

Work worth doing that this PR shouldn't carry becomes an issue, as `/implement-issues` describes: search first, then
open it with the `follow-up` label, a type, the areas and a severity for a risk, and link it in the review summary.

**After it is posted**

When you checked out the branch, return to where you were (`git switch -`) and confirm nothing is left uncommitted or
unpushed.

**Reply**

In Brazilian Portuguese (the PR comments stay in English). For each PR: the verdict, 2 or 3 sentences on the risk and
why, the fixes you pushed, the issues closed or opened, and what a person must check before merging. A PR you skipped
gets one line saying why.
