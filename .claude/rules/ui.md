---
paths:
  - "src/components/ui/**"
  - "src/styles.css"
  - "components.json"
---

# UI primitives and brand tokens

- `src/components/ui` holds shadcn/ui primitives (style `new-york`, `components.json`), as the CLI generates them. Add
  one with `bunx shadcn@latest add <name>`; don't hand-write a primitive or reshape a generated one. Style it where it
  is used, through its props and `cn()`.
- They export their `cva` variants and hooks beside the component, so ESLint's `react-refresh/only-export-components`
  is off for this folder (`eslint.config.js`). Don't put app code here to borrow that exception.
- Most primitives came with the template and aren't used by the page. Remove the ones a change leaves unused in its own
  `refactor:` commit, together with the Radix dependency only it imported.
- `src/styles.css` holds the theme as CSS variables (light and `.dark`) and the brand tokens from the logo: navy for
  the name, the teal→mint gradient (`--brand-gradient`, `bg-brand-gradient`) for the symbol and decorative accents
  only, `--brand-action` (#1F7A85, white text) for the solid primary button, and `text-brand-gradient` in the darker
  contrast tones for gradient text. Never put the logo gradient behind text. Keep text at WCAG AA contrast.
