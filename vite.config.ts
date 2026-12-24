import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// GitHub Pages 项目站点部署在 /portfolio/ 子路径，base 必须与之匹配
export default defineConfig({
  base: '/portfolio/',
  plugins: [react()],
  build: { outDir: 'dist', assetsDir: 'assets' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'],
  },
})
