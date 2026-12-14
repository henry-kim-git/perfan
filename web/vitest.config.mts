import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    deps: { optimizer: { ssr: { enabled: true, include: ['next/image'] } } },
  },
})
