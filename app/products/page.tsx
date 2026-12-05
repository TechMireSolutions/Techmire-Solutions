import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { client } from '@/sanity/lib/client'
import { productsQuery, productsPageQuery } from '@/sanity/lib/queries'
import { urlFor, hasImageAsset } from '@/sanity/lib/image'
import InnerPageHero from '@/components/ui/InnerPageHero'
import FadeUp from '@/components/ui/FadeUp'
import type { Product, ProductsPageData } from '@/sanity/lib/types'

export const revalidate = 60

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://techmiresolutions.com'

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await client.fetch<ProductsPageData | null>(productsPageQuery).catch(() => null)

  const title = pageData?.seo?.metaTitle || 'Our Software Products'
  const description =
    pageData?.seo?.metaDescription ||
    'Explore enterprise-grade software products and SaaS platforms built by Techmire Solutions to streamline operations and accelerate business growth.'
  const canonical = pageData?.seo?.canonicalUrl || `${SITE_URL}/products`
  const ogImageUrl = hasImageAsset(pageData?.seo?.ogImage)
    ? urlFor(pageData!.seo!.ogImage).width(1200).height(630).url()
    : undefined
  const shouldIndex = !pageData?.seo?.noIndex

  return {
    title,
    description,
    keywords: pageData?.seo?.focusKeywords,
    alternates: { canonical },
    robots: {
      index: shouldIndex,
      follow: shouldIndex,
      googleBot: {
        index: shouldIndex,
        follow: shouldIndex,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      siteName: 'TechmireSolutions',
      images: ogImageUrl ? [{ url: ogImageUrl, width: 1200, height: 630, alt: title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  }
}

export default async function ProductsPage() {
  const [products, pageData] = await Promise.all([
    client.fetch<Product[]>(productsQuery).catch(() => []),
    client.fetch<ProductsPageData | null>(productsPageQuery).catch(() => null),
  ])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Our Products', item: `${SITE_URL}/products` },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: pageData?.hero?.title || 'Our Products',
        description:
          pageData?.hero?.subtitle ||
          'Production-ready software platforms engineered by Techmire Solutions.',
        url: `${SITE_URL}/products`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: products.length,
          itemListElement: products.map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: product.title,
            url: `${SITE_URL}/products/${product.slug.current}`,
          })),
        },
      },
    ],
  }

  return (
    <div className="bg-dark text-white min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <InnerPageHero
        overline={pageData?.hero?.overline || 'Software Products'}
        title={pageData?.hero?.title || 'Our Products'}
        subtitle={
          pageData?.hero?.subtitle ||
          'Production-ready software platforms engineered by Techmire Solutions to automate, scale, and accelerate modern businesses.'
        }
      />

      {/* Dynamic Product Catalog — 100% Sanity CMS driven, zero hardcoded items */}
      <section className="py-20 lg:py-28 px-8 lg:px-16 border-t border-white/[0.07]" aria-label="Software products catalog">
        {products.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            {products.map((product, i) => (
              <FadeUp key={product._id} delay={i * 0.06}>
                <article className="group h-full flex flex-col justify-between rounded-[28px] border border-white/[0.07] hover:border-white/20 bg-[#0d0d0d] overflow-hidden transition-colors duration-300">
                  <div>
                    {hasImageAsset(product.heroImage) && product.heroImage && (
                      <Link
                        href={`/products/${product.slug.current}`}
                        className="block relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.07] bg-[#111]"
                      >
                        <Image
                          src={urlFor(product.heroImage).width(1200).height(675).url()}
                          alt={product.heroImage.alt || `${product.title} interface preview`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-700 ease-out"
                        />
                      </Link>
                    )}

                    <div className="p-8 sm:p-10">
                      <div className="flex flex-wrap items-center gap-3 mb-5">
                        <span className="text-[11px] font-medium text-white/30">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {product.badge && (
                          <span className="text-[11px] uppercase tracking-[0.16em] px-3 py-1 rounded-full border border-orange/25 bg-orange/10 text-orange">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      <h2
                        className="font-normal text-white group-hover:text-orange transition-colors duration-300 mb-3"
                        style={{ fontSize: 'clamp(26px, 2.8vw, 40px)', lineHeight: 1.15, letterSpacing: '-0.02em' }}
                      >
                        <Link href={`/products/${product.slug.current}`}>
                          {product.title}
                        </Link>
                      </h2>

                      {product.tagline && (
                        <p className="text-white/75 text-[16px] font-normal mb-3">
                          {product.tagline}
                        </p>
                      )}

                      <p className="text-[#7f7f7f] text-[15px] font-light leading-[1.75] line-clamp-3">
                        {product.shortDescription}
                      </p>

                      {product.highlights && product.highlights.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/[0.06]">
                          {product.highlights.slice(0, 3).map((stat, idx) => (
                            <div key={stat._key || idx}>
                              <p className="text-white text-[18px] font-normal tracking-tight">{stat.value}</p>
                              <p className="text-white/40 text-[12px] font-light mt-0.5">{stat.label}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-8 sm:px-10 pb-8 sm:pb-10 pt-2 flex items-center justify-between gap-4">
                    <Link
                      href={`/products/${product.slug.current}`}
                      className="inline-flex items-center gap-2.5 text-[13px] uppercase tracking-[0.16em] font-medium text-white group-hover:text-orange transition-colors duration-200 min-h-[44px]"
                    >
                      <span>Explore Product</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        size={15}
                        className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                      />
                    </Link>

                    {product.demoUrl && (
                      <a
                        href={product.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[12.5px] text-white/45 hover:text-white transition-colors duration-200 min-h-[44px]"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight aria-hidden="true" size={13} />
                      </a>
                    )}
                  </div>
                </article>
              </FadeUp>
            ))}
          </div>
        ) : (
          <FadeUp>
            <div className="py-16 border border-white/[0.07] rounded-[28px] px-8 sm:px-12 bg-[#0d0d0d] max-w-3xl">
              <span className="inline-block text-[11px] uppercase tracking-[0.2em] text-orange mb-4">
                Coming Soon
              </span>
              <h2
                className="text-white font-normal mb-4"
                style={{ fontSize: 'clamp(24px, 2.8vw, 38px)', lineHeight: 1.2, letterSpacing: '-0.02em' }}
              >
                New software products are preparing for launch.
              </h2>
              <p className="text-[#7f7f7f] text-[15px] font-light leading-[1.75] mb-8">
                Our product lineup is managed dynamically and will appear here as each platform goes live. Looking for an early walkthrough or enterprise solution today?
              </p>
              <Link
                href="/contact-us"
                className="group inline-flex items-center gap-2.5 bg-orange hover:bg-white text-white hover:text-dark text-[13px] font-medium px-7 py-3.5 rounded-full transition-colors duration-300 min-h-[44px]"
              >
                <span>Contact Product Sales</span>
                <ArrowUpRight
                  aria-hidden="true"
                  size={14}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                />
              </Link>
            </div>
          </FadeUp>
        )}
      </section>

      {/* Bottom Enterprise CTA */}
      <section className="bg-light text-[#0a0a0a] py-20 lg:py-28 px-8 lg:px-16">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-2xl">
            <span className="inline-block text-[11px] uppercase tracking-[0.2em] text-orange font-medium mb-4">
              Enterprise &amp; Custom Licensing
            </span>
            <h2
              className="font-normal text-[#0a0a0a]"
              style={{ fontSize: 'clamp(28px, 3.4vw, 48px)', lineHeight: 1.15, letterSpacing: '-0.025em' }}
            >
              {pageData?.cta?.title || 'Need a tailored deployment or custom enterprise build?'}
            </h2>
          </div>

          <Link
            href="/get-a-quote"
            className="group inline-flex items-center justify-center gap-3 bg-dark hover:bg-orange text-white text-[13px] font-medium px-8 py-4 rounded-full transition-colors duration-300 shrink-0 min-h-[48px] self-start lg:self-auto"
          >
            <span>{pageData?.cta?.buttonText || 'Talk to Product Sales'}</span>
            <ArrowUpRight
              aria-hidden="true"
              size={15}
              className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
            />
          </Link>
        </div>
      </section>
    </div>
  )
}
