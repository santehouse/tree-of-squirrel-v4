import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Leave base as '/' for Netlify/Cloudflare Pages
  // If deploying to GitHub Pages as a project page (not root),
  // change base to '/tree-of-squirrel/'
  base: '/',
})
