# Wellspot

WellSpot's link-in-bio page: one page, in the brand's visual identity, with the links WellSpot shares on social
media:

- "Anunciar meu espaço" (announce a space): https://wellspot.com.br/anunciar
- "Buscar espaço para atender" (find a space): https://wellspot.com.br/clinicas
- WellSpot, the main site: https://wellspot.com.br
- WhatsApp: https://wa.me/5581920090013
- Instagram: https://www.instagram.com/wellspot.saude/

Links to `wellspot.com.br` carry the visit's UTM parameters, so the marketplace sees where its visitors came from.
The page's copy is in Brazilian Portuguese.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://wellspot.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bed1fac2-fe2b-4071-aee8-00da70a46e79).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need [Bun](https://bun.sh), the project's package manager (`bun.lock` is the lockfile).

```sh
git clone <this-repository-url>
cd <repository-name>
bun install
bun run dev
```

`AGENTS.md` lists the other commands (lint, type-check, format, tests and build).

## Coding agents

How this repository is worked on with Claude Code (or any agent that reads `AGENTS.md`):

- `AGENTS.md` (imported by `CLAUDE.md`) holds the stack, commands, conventions and how to work alongside Lovable;
  `.claude/rules/` holds the rules for tracking, UI and CI, loaded when a file they cover is opened.
- `/implement-issues <number>…` delivers an issue as a pull request (branch, Conventional Commits, checks, the PR's
  sections in `.github/pull_request_template.md`, follow-up issues). `/review-dependabot <PR>…` reviews a dependency
  update and ends in a merge verdict.
- `.mcp.json` shares the GitHub MCP server, authenticated by `GITHUB_MCP_PAT`, a fine-grained personal access token for
  this repository (contents, issues and pull requests: read and write) exported in the shell the agent starts from.
  Keep it out of the repository.
- `bun install` installs the git hooks (commitlint, lint-staged, type-check and tests before a push).
