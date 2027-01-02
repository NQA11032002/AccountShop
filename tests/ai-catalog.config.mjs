import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('../', import.meta.url)) } },
  esbuild: { jsx: 'automatic' },
  test: { environment: 'jsdom', include: ['tests/ai-catalog.test.tsx', 'tests/skill-library.test.tsx', 'tests/converter.test.tsx', 'tests/mindmap.test.tsx', 'tests/flashcard.test.tsx'] },
});
