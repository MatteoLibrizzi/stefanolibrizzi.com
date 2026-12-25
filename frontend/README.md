# Frontend Guide (`frontend/`)

React 19, TypeScript, Vite 6, Tailwind CSS v4, and `motion/react` single-page application for Stefano Librizzi's portfolio and interactive statistical laboratory.

## Directory Map

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── projects/                 # Static project images & PDFs (served at /projects/*)
├── src/
│   ├── content/
│   │   ├── schema.ts             # TypeScript interfaces for all portfolio content
│   │   └── portfolio.ts          # Editable bio, projects, universities, languages, skills, links
│   ├── api/
│   │   ├── types.ts              # Frontend mirrors of FastAPI Pydantic schemas
│   │   └── client.ts             # Relative /api/v1/* fetch client + offline fallback
│   ├── simulations/
│   │   ├── distributions.ts      # Pure probability PDFs, CLT samplers, local Beta-Binomial engine
│   │   └── conjugate.ts          # Normal-Normal and Normal-Inverse-Gamma updates, intervals, contours
│   ├── components/
│   │   ├── layout/Navbar.tsx     # Scroll progress bar, desktop pill nav, mobile menu sheet, theme toggle
│   │   ├── hero/                 # HeroSection.tsx + desktop StochasticCanvas.tsx + mobile MobileSignalDeck.tsx
│   │   ├── lab/                  # StatisticalLab.tsx, BayesianApiLab.tsx, ConjugateLab.tsx, CltPlayground.tsx
│   │   ├── projects/             # Filterable ProjectsShowcase.tsx + deep-dive modal
│   │   ├── trajectory/           # AcademicSection.tsx (education, stack, languages)
│   │   └── contact/              # FooterSection.tsx (internship banner + contact links)
│   ├── App.tsx                   # Theme state, section observer, page composition
│   ├── index.css                 # Light & dark CSS variables, coordinate grid, font bindings
│   └── main.tsx                  # Bundled @fontsource imports and React root
└── vite.config.ts                # Proxies /api/* to http://127.0.0.1:8000 in local dev
```

## Commands

```bash
npm install          # Install dependencies from https://registry.npmjs.org/
npm run dev          # Start Vite dev server on http://localhost:5173
npm run typecheck    # Run strict TypeScript project check (tsc -b)
npm run build        # Run tsc -b and build production static assets into dist/
```

## How to Add or Edit a Project

1. If you have a figure or report PDF, place it in `public/projects/` (for example `public/projects/my-plot.png`).
2. Open `src/content/portfolio.ts` and add an entry to `projects`:
   - Set `featured: true` together with `imageUrl: "/projects/my-plot.png"` to render a full-width two-column showcase card.
   - Choose a `motif` (`"ternary"`, `"conformal"`, `"marl"`, or `"backtest"`) for standard one-column cards, or add a new SVG mini-motif in `MotifGraphic` inside `src/components/projects/ProjectsShowcase.tsx`.
   - Set `repoUrl` or `reportUrl` if you want direct action buttons on the card and inside the detail modal.
3. Run `npm run build` to verify TypeScript types before pushing.

## Animations & Styling Notes

- **Declarative Motion (`motion/react`)**: Navigation pills, lab tab switchers, and project category filters use shared `layoutId` spring animations. Modals and filtered cards use `AnimatePresence`.
- **Canvas Accessibility**: `StochasticCanvas.tsx` checks `prefers-reduced-motion` and renders a static density field when reduced motion is requested by the operating system.
- **Self-Hosted Typography**: `Instrument Serif`, `Plus Jakarta Sans Variable`, and `JetBrains Mono Variable` are bundled from `@fontsource` npm packages in `src/main.tsx`, avoiding external third-party font requests.
- **Themes**: Edit color variables under `:root` (light mode) and `html.dark` (dark mode) in `src/index.css`.
