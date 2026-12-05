import { NextResponse } from 'next/server'
import { client } from '@/sanity/lib/client'
import { productsQuery } from '@/sanity/lib/queries'
import { urlFor, hasImageAsset } from '@/sanity/lib/image'
import { escapeHtml } from '@/lib/form-security'
import type { Product } from '@/sanity/lib/types'

export const revalidate = 60

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://techmiresolutions.com'

export async function GET() {
  const products = await client.fetch<Product[]>(productsQuery).catch(() => [])
  const indexableProducts = products.filter((p) => !p.seo?.noIndex)

  const urlsXml = indexableProducts
    .map((product) => {
      const loc = escapeHtml(`${SITE_URL}/products/${product.slug.current}`)
      const lastmod = product._updatedAt
        ? new Date(product._updatedAt).toISOString()
        : new Date().toISOString()

      const imageTag = hasImageAsset(product.heroImage) && product.heroImage
        ? `<image:image><image:loc>${escapeHtml(
            urlFor(product.heroImage).width(1200).height(675).url()
          )}</image:loc><image:title>${escapeHtml(
            product.heroImage.alt || product.title
          )}</image:title></image:image>`
        : ''

      return `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority>${imageTag}</url>`
    })
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml}
</urlset>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  })
}
