---
kind: frontend_style
name: 'Frontend Styling: Plain CSS with BEM-like Modifiers and CSS Custom Properties'
category: frontend_style
scope:
    - '**'
source_files:
    - frontend/src/index.css
    - frontend/src/App.css
    - frontend/package.json
---

## Approach

The frontend uses **plain CSS** (no preprocessors, no CSS-in-JS, no component library). Styles are authored as traditional `.css` files imported by the React entry points (`main.jsx` → `index.css`, `App.jsx` → `App.css`). The build toolchain is Vite + `@vitejs/plugin-react`; there is no Tailwind, PostCSS config, or design-token system.

## Key Files

- `frontend/src/index.css` — global root variables, font stack, reset, body defaults.
- `frontend/src/App.css` — page-level layout and component styles for the starter UI.
- `frontend/package.json` — declares only `react` / `react-dom` as runtime deps; no styling libraries.
- `frontend/vite.config.js` — Vite configuration (no CSS plugin overrides).

## Architecture & Conventions

1. **Global theme via CSS custom properties.** `index.css` defines a single `:root` block that sets:
   - Font family stack: `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
   - Default text color `#334155` and background `#f5f7fb`
   - Typography settings: `font-synthesis: none`, `text-rendering: optimizeLegibility`, `-webkit-font-smoothing: antialiased`, `font-optical-sizing: auto`
   - A universal `box-sizing: border-box` reset applied via `*`.

2. **BEM-inspired naming.** `App.css` uses a mix of class names:
   - Element classes like `.page`, `.card`, `.eyebrow`, `.intro`, `.message`, `.error`, `.stack`.
   - Block/element combinations like `.connection__dot`.
   - Modifier classes using double-dash suffixes: `.connection--connected`, `.connection--disconnected`.
   This is a lightweight BEM variant rather than a strict implementation.

3. **Responsive strategy:**
   - Fluid typography via `clamp()` on `h1` (`clamp(2.2rem, 7vw, 3.5rem)`) and card padding (`clamp(28px, 7vw, 56px)`).
   - Width constrained with `min(100%, 620px)` on `.card`.
   - Grid-based centering with `display: grid; place-items: center` on `.page`.
   - Flexbox used for small layouts (`.connection`, `.stack`).
   - No media queries are present in either CSS file; responsiveness is achieved through fluid units and viewport-relative sizing.

4. **Color palette:** Hardcoded hex values throughout (`#dfe5ec`, `#fff`, `#2563eb`, `#152238`, `#637083`, `#475569`, `#94a3b8`, `#16a34a`, `#dc2626`, `#334155`, `#eff6ff`, `#1d4ed8`). There is no centralized token file or CSS variable map for colors beyond the two globals in `:root`.

5. **No design tokens, no theme abstraction.** Colors, spacing, and typography values are written inline in selectors rather than referenced from variables. There is no `tailwind.config.*`, no `theme.js`, and no style dictionary.

6. **No component-scoped CSS modules or CSS-in-JS.** All styles are plain global CSS files bundled by Vite.

## Conventions Observed

- Global resets and base styles live in `src/index.css`; page/component styles live in sibling `*.css` files co-located with their components (e.g., `App.css` alongside `App.jsx`).
- Class names follow a BEM-like convention: block names use kebab-case (`.page`, `.card`), element sub-parts use double underscore (`.connection__dot`), modifiers use double dash (`.connection--connected`).
- Responsive sizing relies on `clamp()`, `min()`, and viewport units (`vh`, `vw`) rather than breakpoints.
- Typography is centered around the Inter font family with system fallbacks.
- The project has no styling-related dev dependencies beyond Vite and React — no Sass, Less, Tailwind, Styled Components, Emotion, etc.

## Rules Enforced

- No styling libraries are declared in `frontend/package.json`; adding one would require an explicit dependency change.
- Linting is configured via Oxlint (`oxlint` script, `.oxlintrc.json`); this enforces JavaScript/JSX rules but does not lint CSS.
- There is no documented style guide or enforced CSS convention beyond what the existing files demonstrate.