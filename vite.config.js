import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Emits URL-dependent SEO files only when a real production domain is configured.
// Nothing is invented: without VITE_SITE_URL no canonical/og:url is published.
function seoFiles(siteUrl) {
  const origin = siteUrl.replace(/\/+$/, '')

  return {
    name: 'portfolio-seo-files',
    apply: 'build',
    transformIndexHtml(html) {
      if (!origin) return html.replace('<!-- SITE_META -->', '')
      return html.replace(
        '<!-- SITE_META -->',
        [
          `<link rel="canonical" href="${origin}/" />`,
          `<meta property="og:url" content="${origin}/" />`,
          `<meta property="og:image" content="${origin}/favicon.svg" />`,
          `<meta property="og:image:type" content="image/svg+xml" />`,
          `<meta name="twitter:url" content="${origin}/" />`,
        ].join('\n    '),
      )
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: origin
          ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${origin}/</loc>\n  </url>\n</urlset>\n`
          : '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Set VITE_SITE_URL to generate sitemap entries. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" />\n',
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const siteUrl = (env.VITE_SITE_URL ?? '').trim()

  return {
    plugins: [react(), tailwindcss(), seoFiles(siteUrl)],
    build: {
      // The lazy-loaded Three.js scene exceeds 500 kB; it is a separate vendor chunk.
      chunkSizeWarningLimit: 1000,
    },
  }
})
