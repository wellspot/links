# Wellspot

quero criar uma pagina no estilo linktree para colocar os contatos da wellspot.

- Anunciar meu espaço: https://wellspot.com.br/anunciar
- Encontrar espaço: https://wellspot.com.br/clinicas
- WellSpot: https://wellspot.com.br
- WhatsApp: https://wa.me/5581920090013
- intagram: https://www.instagram.com/wellspot.saude/

Busque no wellspot.com.br para criar a uma pagina utilizando os logos e a identidade visual do site

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://wellspot.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/bed1fac2-fe2b-4071-aee8-00da70a46e79).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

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
