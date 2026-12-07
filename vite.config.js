import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS === 'true' ? '/pagina-publicidad/' : '/',
  plugins: [
    react(),
    {
      name: 'github-pages-spa-fallback',
      enforce: 'post',
      generateBundle(_, bundle) {
        const indexHtml = bundle['index.html']
        if (indexHtml?.type === 'asset') {
          this.emitFile({ type: 'asset', fileName: '404.html', source: indexHtml.source })
        }
      },
    },
  ],
})
