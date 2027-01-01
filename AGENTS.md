# AGENTS.md

This file provides guidance to AI coding agents working in this repository.

## Project Overview

Sewing Machine Service — an Astro-based website.

## Development Commands

```bash
pnpm install       # Install dependencies
pnpm run dev       # Start dev server at localhost:4321
pnpm run build     # Build for production
pnpm run test      # Run tests
pnpm run lint      # Lint with oxlint
pnpm run fmt       # Format with oxfmt
pnpm run fmt:check # Check formatting without changing files
```

## Code Style

- **Linter**: [oxlint](https://oxc.rs/docs/guide/usage/linter.html) — run `pnpm run lint` before committing
- **Formatter**: [oxfmt](https://oxc.rs/docs/guide/usage/formatter.html) — run `pnpm run fmt` to auto-format
- **CI enforcement**: Both `pnpm run lint` and `pnpm run fmt:check` must pass in CI
- Configuration: `.oxlintrc.json` and `.oxfmtrc.json`

## Test-Driven Development (MANDATORY)

**All development in this project MUST follow TDD (Red-Green-Refactor).**

### The TDD Cycle

1. **Red**: Write a failing test that defines the expected behavior. Run it and confirm it fails for the right reason.
2. **Green**: Write the minimum production code to make the test pass. Run it and confirm it passes.
3. **Refactor**: With tests green, improve code structure without changing behavior. Run tests after each change.

### Rules

- **Never write production code without a failing test first.** No exceptions.
- **Bug fixes**: Start by writing a test that reproduces the bug (and fails). Then fix the code.
- **Tests must use independent expected values** — never mirror the implementation formula.
- **Run the full test suite** before considering any task complete. All tests must pass.
- **If asked to skip tests**, refuse and explain that TDD is a project requirement.

### Test Framework

Tests use [Vitest](https://vitest.dev). Place tests alongside source files or in a `tests/` directory following existing patterns.

```bash
pnpm run test           # Unit tests
pnpm run test:watch     # Watch mode
pnpm run test:coverage  # With coverage report
pnpm run test:a11y      # Accessibility tests (axe-core)
```

## UI Quality (MANDATORY)

**All UI work MUST be checked for accessibility, user experience, and design consistency.**

### Accessibility (WCAG 2.1 AA)

- **Color contrast**: Minimum 4.5:1 for text, 3:1 for UI components
- **Keyboard navigation**: Every interactive element must be reachable and operable via keyboard
- **ARIA labels**: Use proper ARIA attributes for screen readers
- **Focus management**: Visible focus indicators, logical tab order
- **Images**: All images must have alt text (or `alt=""` for decorative)
- **Forms**: All inputs must have associated labels
- **Headings**: Proper heading hierarchy (never skip levels)
- **Links**: All links must have accessible names

Run `pnpm run test:a11y` to verify accessibility with axe-core.

### User Experience

- **Edge cases**: Handle empty states, loading states, error states, and success states
- **Responsive design**: Test on mobile, tablet, and desktop viewports
- **Error handling**: Show clear, actionable error messages
- **Feedback**: Provide visual feedback for all user actions

### Design Consistency

- **Follow existing patterns**: Check `DESIGN.md` or existing components before creating new patterns
- **Consistent spacing**: Use the same spacing scale throughout
- **Consistent typography**: Follow the established type hierarchy
- **Consistent colors**: Use the defined color palette
- **Component reuse**: Prefer extending existing components over creating new ones

## Project Structure

```
/
├── public/           # Static assets
├── src/
│   └── pages/        # Astro pages (file-based routing)
├── _bmad/            # BMAD Method configuration
├── _bmad-output/     # BMAD planning documents and tickets
├── .agents/skills/   # BMAD skill definitions
└── AGENTS.md         # This file
```

## BMAD Method

This project uses BMAD Method for AI-assisted development. Key agents:

- **John** (PM) — Product requirements and planning
- **Sofia** (PO) — Epic/story breakdown and tracking
- **Sally** (UX) — Design and user experience
- **Winston** (Architect) — Technical architecture decisions
- **Amelia** (Dev) — Implementation (enforces TDD)

Planning documents and tickets live in `_bmad-output/`.
