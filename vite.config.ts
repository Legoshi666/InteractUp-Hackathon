import { existsSync, readdirSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Lists the real files in public/assets/community at build time, so the site
// never requests an image that does not exist. Missing ones get a typeset notice.
const dir = 'public/assets/community/web'
const files = existsSync(dir) ? readdirSync(dir) : []

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: { __COMMUNITY_FILES__: JSON.stringify(files) },
})
