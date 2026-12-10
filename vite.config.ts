import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' により、GitHub Pagesのリポジトリ名配下でも相対パスで動作する。
// マルチページ構成: 本体 (index.html) とスタッフ専用ページ (staff-repi/index.html)。
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        staff: 'staff-repi/index.html',
      },
    },
  },
})
