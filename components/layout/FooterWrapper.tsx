import { client } from '@/sanity/lib/client'
import { urlFor, hasImageAsset } from '@/sanity/lib/image'
import { siteSettingsQuery, navProductsQuery } from '@/sanity/lib/queries'
import type { SiteSettings, ProductNavItem } from '@/sanity/lib/types'
import Footer from './Footer'

export default async function FooterWrapper() {
  const [settings, products] = await Promise.all([
    client.fetch<SiteSettings | null>(siteSettingsQuery, {}, { next: { revalidate: 60 } }).catch(() => null),
    client.fetch<ProductNavItem[]>(navProductsQuery, {}, { next: { revalidate: 60 } }).catch(() => []),
  ])

  const logoUrl = hasImageAsset(settings?.logo)
    ? urlFor(settings!.logo).width(120).height(120).url()
    : null

  return <Footer logoUrl={logoUrl} products={products || []} />
}
