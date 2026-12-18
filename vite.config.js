import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import * as profile from './src/data/profile.js'
import { headTags, robotsTxt, sitemapXml, staticPage } from './src/lib/seo.js'

// Search engine tags, the plain-text page, sitemap.xml and robots.txt, all built from
// src/data/profile.js, so updating that file updates what search engines see.
function seo() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date())
  const files = {
    '/sitemap.xml': { type: 'application/xml', body: () => sitemapXml(profile, { today }) },
    '/robots.txt': { type: 'text/plain', body: () => robotsTxt(profile) },
  }
  return {
    name: 'seo',
    transformIndexHtml: (html) =>
      html.replace('<!-- seo:head -->', headTags(profile, { today })).replace('<!-- seo:static -->', staticPage(profile)),
    generateBundle() {
      for (const [path, f] of Object.entries(files)) this.emitFile({ type: 'asset', fileName: path.slice(1), source: f.body() })
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const f = files[req.url]
        if (!f) return next()
        res.setHeader('Content-Type', f.type)
        res.end(f.body())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react(), seo()],
})
