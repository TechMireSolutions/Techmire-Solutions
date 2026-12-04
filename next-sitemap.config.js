const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://techmiresolutions.com'

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl,
  generateRobotsTxt: true,
  exclude: ['/studio', '/studio/*', '/api/*', '/products-sitemap.xml'],
  transform: async (config, path) => {
    const isProductPage = path === '/products' || path.startsWith('/products/')
    const isHome = path === '/'
    return {
      loc: path,
      changefreq: isProductPage ? 'weekly' : config.changefreq,
      priority: isHome ? 1.0 : isProductPage ? 0.9 : config.priority,
      lastmod: config.autoLastmod ? new Date().toISOString() : undefined,
    }
  },
  robotsTxtOptions: {
    additionalSitemaps: [`${siteUrl}/products-sitemap.xml`],
    policies: [
      { userAgent: '*', allow: '/', disallow: ['/studio', '/api'] },
    ],
  },
}
