import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['price.ts', 'api/*.ts', 'app/**/*.tsx', 'app/api/**/*.ts'],
      reporter: ['text', 'html']
    }
  }
})
