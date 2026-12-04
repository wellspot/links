<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

# WellSpot links

The WellSpot link-in-bio page (https://wellspot.lovable.app): one page with the links to announce a space, find a
space, the main site, WhatsApp and Instagram, in the brand's identity. It sends visitors to `wellspot.com.br` (the
marketplace, repository `miltonmc/wellspot-core`), carrying their UTMs, and reports page views to GA4. Its north star
is in `.lovable/north-star/north-star.md`: visitors who open one of the links each week.

User-facing copy is **Brazilian Portuguese**; code, identifiers, comments, commits and pull requests are **English**.

## Stack

TanStack Start (React 19, file-based routing in `src/routes`, SSR) built by Vite through
`@lovable.dev/vite-tanstack-config`, deployed by Lovable as a Cloudflare Worker (nitro). Tailwind 4 with shadcn/ui
(`src/components/ui`, Radix). Bun is the package manager (`bun.lock`; `bunfig.toml` holds a 24-hour release-age guard
on new versions). Vitest with jsdom and Testing Library for tests.

Read `vite.config.ts` before touching the build: the Lovable config already adds the plugins (React, Tailwind, the `@`
alias, nitro) and adding one again breaks the app. `src/routes/README.md` has the routing conventions, and
`src/routeTree.gen.ts` is generated.

## Commands

```bash
bun install           # bun.lock is the lockfile; never add package-lock.json
bun run dev           # vite dev
bun run build         # vite build (the Worker in .output)
bun run lint          # eslint; a warning fails it, like an error
bun run type-check    # tsc --noEmit
bun run format        # prettier --write (double quotes, 100 cols)
bun run format:check  # what CI runs
bun run test          # vitest run
bunx vitest run src/test/utm.test.ts   # a single test file
```

Git hooks (husky): `commit-msg` runs commitlint (Conventional Commits), `pre-commit` runs lint-staged (ESLint `--fix`
and Prettier on the staged files), `pre-push` runs `type-check` and `test`. CI (`.github/workflows/ci.yml`) runs
format check, lint, type-check, tests and the build on every pull request, on every push to `main` and weekly.
Dependabot (`.github/dependabot.yml`) opens weekly bun and Actions updates.

## Working with Lovable

`main` is the branch Lovable is connected to: every push to it shows up in the Lovable editor, and every prompt there
commits to it directly, without a pull request and without the git hooks. So:

- Work on a branch and deliver through a pull request; never push to `main` directly.
- Never rewrite `main`'s history (see the Lovable block above). A branch of your own that was never merged can be
  rebased and pushed with `--force-with-lease`.
- `main` moves under you while Lovable is in use: `git fetch origin && git rebase origin/main` before every push.
- Lovable's commits don't follow Conventional Commits and may break a check; CI on `main` is what catches it. Fix it in
  a pull request of your own rather than amending theirs.

## Source layout

| Path                | Role                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `src/routes`        | Routes: `__root.tsx` (shell, `<head>`, GA page views) and `index.tsx` (the page and links) |
| `src/lib`           | Logic: `utm.ts` (UTMs on outbound links), `analytics.ts` (GA4), error capture and page     |
| `src/components/ui` | shadcn/ui primitives, as generated                                                         |
| `src/assets`        | Lovable assets (`*.asset.json` point at the CDN)                                           |
| `src/test`          | Tests (`*.test.ts(x)`) and their setup                                                     |
| `src/server.ts`     | SSR entry: wraps errors so the Worker logs their stack                                     |

Keep logic in plain functions in `src/lib` (no React, no globals beyond what they take as arguments where possible) and
test it there; components only wire it up.

## Conventions

- Imports use the `@/` alias (→ `src/`).
- Links to `wellspot.com.br` go through `addTrackingParameters` (`lib/utm.ts`) so the visit's UTMs reach the
  marketplace; third-party links (WhatsApp, Instagram) stay as they are. GA4 loads only in production builds, once,
  with automatic page views off (`lib/analytics.ts`); read `.claude/rules/tracking.md` before changing either.
- Add a shadcn/ui primitive with the shadcn CLI (`components.json`) rather than by hand, and keep generated primitives
  as generated: style them through props and `cn()` at the call site.
- The brand's colours and gradient are tokens in `src/styles.css` (`--brand-*`, `bg-brand-gradient`,
  `text-brand-gradient`, `shadow-brand`): use them, not raw hex values.
- Tests: a test for every behaviour change, a failing test first for a bug. Tested logic stays in modules that render
  nothing, so the test needs no DOM; `src/test/index-links.test.tsx` renders the page and checks the real `href`s.
- Delete what your change leaves unused in the same PR (the function, its export, the file, the dependency).
- Commits follow Conventional Commits (`feat(links): …`, `fix(analytics): … (closes #N)`), small and one concern each.
- Secrets live in Lovable (see the block above). Only `VITE_*` variables reach the browser, and they are public.

## Delivery

`/implement-issues <number>…` (`.claude/commands/implement-issues.md`) is how an issue is delivered here: the branch,
the checks, the PR's sections and the follow-up issues. `/review-dependabot <PR>…`
(`.claude/commands/review-dependabot.md`) reviews a Dependabot update and ends in a merge verdict. Change the delivery
process there, and the facts about the repository here. Path-scoped rules in `.claude/rules/` load when a file they
cover is opened (any other agent reads the rule before changing such a file):

- `.claude/rules/tracking.md`: `src/lib/{utm,analytics}.ts`, `src/routes/{__root,index}.tsx`.
- `.claude/rules/ui.md`: `src/components/ui/**`, `src/styles.css`, `components.json`.
- `.claude/rules/ci.md`: `.github/**`, `.husky/**`, `commitlint.config.js`.

When a rule's `paths:` change, change its line here in the same commit.
