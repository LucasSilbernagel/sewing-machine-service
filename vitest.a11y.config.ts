import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/a11y/**/*.{test,spec}.{js,ts}'],
    setupFiles: ['./tests/a11y/setup.ts'],
  },
});
