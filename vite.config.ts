import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The app is published from the /docs folder of this repository on GitHub Pages,
// so the base path has to match the repository name.
export default defineConfig({
  plugins: [react()],
  base: '/freelance-tracker/',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
})
