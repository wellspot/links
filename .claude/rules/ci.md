---
paths:
  - ".github/**"
  - ".husky/**"
  - "commitlint.config.js"
---

# CI and git hooks

- CI (`.github/workflows/ci.yml`) is one job (GitHub bills each job by the whole minute):
  `bun install --frozen-lockfile`, then `format:check`, `lint`, `type-check`, `test` and `build`. It runs on pull requests, on every
  push to `main` (Lovable commits there without a pull request, so this is the only check its commits get) and weekly.
  A quick new check goes into this job rather than a job of its own.
- Pin every action by its full commit SHA, with the version in a comment (`uses: owner/action@<sha> # vX.Y.Z`);
  Dependabot's `github-actions` updates keep them current. Give each workflow `permissions: contents: read` unless it
  must write, and checkout `persist-credentials: false`.
- Dependabot (`.github/dependabot.yml`) groups minor and patch bun updates weekly and leaves out what Lovable pins for
  its build (`@lovable.dev/*`, TanStack Start and Router, Vite, nitro): Lovable upgrades those itself.
- Hooks (`.husky/`): `commit-msg` runs commitlint (`commitlint.config.js`, Conventional Commits), `pre-commit` runs
  lint-staged (`package.json`), `pre-push` runs `type-check` and `test`. Hooks are installed by `bun install` (the
  `prepare` script); CI installs with `--ignore-scripts`, so they never run there.
- The repository is private on GitHub's free plan, so `main` can't have a ruleset or branch protection requiring CI:
  the pull request process is what keeps a red check from merging. Don't merge with a failing check.
