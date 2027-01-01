# Sewing Machine Service by Wayne

An accessible [Astro](https://astro.build) recreation of [Sewing Machine Service by Wayne](https://sewingmachineservicebywayne.com/). The site migrates the original core pages, 67 workshop posts and 73 optimized images into a fresh, static design.

## Commands

| Command | Action |
| :-- | :-- |
| `pnpm install` | Install dependencies |
| `pnpm run dev` | Start the local dev server at `localhost:4321` |
| `pnpm run build` | Build the production site to `dist/` |
| `pnpm run preview` | Preview the production build locally |
| `pnpm run test` | Run unit and migrated-content tests |
| `pnpm run test:a11y` | Build the site and run axe-core against rendered pages |
| `pnpm run lint` | Lint with oxlint |
| `pnpm run fmt` | Format source files with oxfmt |
| `pnpm run fmt:check` | Check formatting without changing files |
| `pnpm run scrape` | Re-migrate public content and images from the original website |

## Migration

The scraper uses the existing `jsdom` dev dependency and requires `curl` plus network access. It reads the original public sitemap, excludes tag/category archives, extracts and sanitizes main content, downloads scaled images, and rewrites these generated files:

- `src/data/pages.json`
- `src/data/posts.json`
- `src/data/scrape-meta.json`
- `public/images/pages/`
- `public/images/blog/`

Run `pnpm run scrape` only when intentionally refreshing the migration. Review the resulting diff before committing. The custom Astro layouts and curated page copy are separate from the generated data.

## Project structure

```text
/
├── public/images/       # Locally migrated original photography
├── scripts/             # Repeatable scraper and parsing library
├── src/
│   ├── components/      # Shared cards, navigation and calls to action
│   ├── data/            # Business details and generated migration data
│   ├── layouts/         # HTML shell and SEO metadata
│   ├── pages/           # Core routes and dynamic workshop posts
│   ├── styles/          # Responsive, large-type design system
│   └── utils/           # Content types and formatting helpers
├── tests/               # Unit, content and rendered accessibility tests
└── _bmad-output/        # Source audit and implementation plan
```

## Accessibility and content notes

- The design uses an 18px baseline, high-contrast colors, large tap targets, visible focus states, semantic landmarks and a skip link.
- Mobile navigation wraps into large links rather than depending on JavaScript or a hidden menu.
- Reduced-motion preferences are respected.
- Rendered core pages and a representative workshop post are tested with axe-core.
- The original Squarespace form is replaced with direct telephone and email actions so the static site does not present a non-working form.
- Original content and photography remain attributed to Sewing Machine Service by Wayne; source URLs are retained in migrated data and post pages.

## Verification

```bash
pnpm run test
pnpm run test:a11y
pnpm run lint
pnpm run fmt:check
```
