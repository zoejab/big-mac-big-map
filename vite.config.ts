import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the build works at any GitHub Pages URL
  // (username.github.io/repo-name/) without hardcoding the repo name.
  base: './',
})
