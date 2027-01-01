# Sewing Machine Service by Wayne — Astro rebuild plan

## Source audit

- Source: https://sewingmachineservicebywayne.com/
- The Squarespace sitemap exposes 238 URLs: 81 content pages/posts and 157 tag/category archives.
- Core content includes the homepage, contact details, two drop-off locations, preparation instructions, scissor sharpening, lessons, about, testimonials, and machine recommendations.
- The workshop archive contains approximately 70 dated repair notes, many with original photography.
- The current contact form depends on Squarespace. The rebuild will use direct telephone and email actions rather than a non-functional static form.

## Information architecture

- `/` — accessible homepage with primary call and drop-off actions
- `/services` — repair, servicing, scissor sharpening, and lessons overview
- `/scissors-sharpening` — original service detail preserved
- `/lessons` — original lesson detail preserved
- `/drop-off` — drop-off overview and location links
- `/waynes-sewing-machine-repair` — Oliver workshop address and arrival directions
- `/cabas-quilting-cottage` — Grand Forks drop-off information
- `/what-you-should-bring` — large, scannable preparation checklist
- `/about` — Wayne's experience and background
- `/testimonials` — customer words
- `/machinerecommendations` — original recommendations and links
- `/contact` — click-to-call, email, appointment policy, and service area
- `/blog` — recent workshop notes and a year-grouped complete archive
- `/blog/...` — every migrated post at its original dated URL
- `/home` — legacy homepage alias

## Design direction

- Warm cream surfaces, deep evergreen text and actions, and a restrained copper accent.
- System typography with an 18px baseline, generous line height, clear heading hierarchy, and no thin or small text.
- Large tap targets, visible focus states, simple wrapping navigation instead of a JavaScript-dependent mobile menu, and full-width mobile actions.
- Authentic local photography from the original site, with meaningful alternative text and lazy loading below the fold.
- Reusable cards, section headings, calls to action, and content-prose styling for consistent spacing and responsive behavior.

## Accessibility requirements

- WCAG 2.1 AA contrast, semantic landmarks, one main heading per page, labelled navigation, and a skip link.
- Keyboard-operable links and controls with a high-visibility focus indicator.
- Telephone and email links use readable labels; no interaction relies on hover, animation, or a mobile-only menu.
- Reduced-motion preferences are respected.
- Rendered core pages and a representative workshop post are checked with axe-core.

## Migration approach

- Add a repeatable Node scraper using the existing `jsdom` dev dependency and `curl` for transport.
- Read the public sitemap, exclude tag/category archives, extract main page and article content, remove scripts/forms/tracking, and sanitize retained markup.
- Save structured core-page and post data under `src/data/`.
- Download scaled original images into `public/images/` and rewrite migrated markup to local paths.
- Build custom Astro layouts around the migrated content rather than reproducing the broken Squarespace theme.

## Verification and delivery

- Red/green/refactor tests for scraper behavior, content integrity, business details, and date formatting.
- Run unit tests, axe accessibility tests, lint, formatting check, and a production build.
- Check key color pairs independently for contrast and inspect generated routes and local asset references.
- Deliver on a `vibe/` branch with a draft pull request against `main`.
