import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { PortableText } from '@portabletext/react'
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Check,
  CheckCircle,
  CheckCircle2,
  Clock,
  Code,
  Code2,
  Compass,
  Cpu,
  Database,
  FileSearch,
  Globe,
  Handshake,
  Layers,
  Layout,
  Lightbulb,
  Lock,
  Megaphone,
  Palette,
  PenTool,
  Rocket,
  Search,
  Settings,
  Shield,
  Smartphone,
  Sparkles,
  Target,
  Terminal,
  TrendingUp,
  Users,
  Workflow,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { client } from '@/sanity/lib/client'
import { productBySlugQuery, productsQuery } from '@/sanity/lib/queries'
import { urlFor, hasImageAsset } from '@/sanity/lib/image'
import FadeUp from '@/components/ui/FadeUp'
import ProductInquiryModal from '@/components/products/ProductInquiryModal'
import ProductFaqAccordion from '@/components/products/ProductFAQAccordion'
import type { Product, SanityImage } from '@/sanity/lib/types'

export const revalidate = 60
export const dynamicParams = true

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://techmiresolutions.com'

const FEATURE_ICON_MAP: Record<string, LucideIcon> = {
  award: Award,
  barchart3: BarChart3,
  checkcircle: CheckCircle,
  checkcircle2: CheckCircle2,
  clock: Clock,
  code: Code,
  code2: Code2,
  compass: Compass,
  cpu: Cpu,
  database: Database,
  filesearch: FileSearch,
  globe: Globe,
  handshake: Handshake,
  layers: Layers,
  layout: Layout,
  lightbulb: Lightbulb,
  lock: Lock,
  megaphone: Megaphone,
  palette: Palette,
  pentool: PenTool,
  rocket: Rocket,
  search: Search,
  settings: Settings,
  shield: Shield,
  smartphone: Smartphone,
  sparkles: Sparkles,
  target: Target,
  terminal: Terminal,
  trendingup: TrendingUp,
  users: Users,
  workflow: Workflow,
  zap: Zap,
}

function getFeatureIcon(name?: string): LucideIcon {
  if (!name) return Sparkles
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, '')
  return FEATURE_ICON_MAP[normalized] || Sparkles
}

const portableTextComponents = {
  types: {
    image: ({ value }: { value: SanityImage & { alt?: string; caption?: string } }) => {
      if (!hasImageAsset(value)) return null
      return (
        <figure className="my-12">
          <div className="relative w-full aspect-[16/9] rounded-[24px] overflow-hidden border border-white/[0.07] bg-[#111]">
            <Image
              src={urlFor(value).width(1400).url()}
              alt={value.alt || 'Product screenshot'}
              fill
              sizes="(max-width: 1200px) 100vw, 1000px"
              className="object-cover"
            />
          </div>
          {value.caption && (
            <figcaption className="text-white/40 text-[13px] font-light mt-3">
              {value.caption}
            </figcaption>
          )}
        </figure>
      )
    },
  },
  block: {
    normal: ({ children }: { children?: React.ReactNode }) => (
      <p className="text-[#9a9a9a] text-[16px] leading-[1.85] font-light mb-6">{children}</p>
    ),
    h2: ({ children }: { children?: React.ReactNode }) => (
      <h2 className="text-white font-normal text-2xl sm:text-3xl mb-5 mt-12 leading-[1.2] tracking-[-0.02em]">
        {children}
      </h2>
    ),
    h3: ({ children }: { children?: React.ReactNode }) => (
      <h3 className="text-white font-normal text-xl sm:text-2xl mb-4 mt-10 leading-snug">
        {children}
      </h3>
    ),
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <blockquote className="pl-6 border-l-2 border-orange my-8 text-white/75 italic text-lg leading-relaxed">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: { children?: React.ReactNode }) => (
      <ul className="list-disc list-outside ml-5 mb-8 space-y-3 text-[#9a9a9a] marker:text-orange text-[16px] font-light">
        {children}
      </ul>
    ),
    number: ({ children }: { children?: React.ReactNode }) => (
      <ol className="list-decimal list-outside ml-5 mb-8 space-y-3 text-[#9a9a9a] marker:text-orange text-[16px] font-light">
        {children}
      </ol>
    ),
  },
  marks: {
    strong: ({ children }: { children?: React.ReactNode }) => (
      <strong className="font-medium text-white">{children}</strong>
    ),
    link: ({ children, value }: { children?: React.ReactNode; value?: { href?: string } }) => {
      const external = (value?.href || '').startsWith('http')
      return (
        <a
          href={value?.href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="text-orange hover:text-white underline underline-offset-4 transition-colors duration-200"
        >
          {children}
        </a>
      )
    },
  },
}

export async function generateStaticParams() {
  const products = await client.fetch<Product[]>(productsQuery).catch(() => [])
  return products.map((p) => ({ slug: p.slug.current }))
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const product = await client
    .fetch<Product | null>(productBySlugQuery, { slug: params.slug })
    .catch(() => null)

  if (!product) {
    return {
      title: 'Product Not Found',
      robots: { index: false, follow: false },
    }
  }

  const metaTitle =
    product.seo?.metaTitle ||
    (product.tagline ? `${product.title} — ${product.tagline}` : product.title)
  const metaDescription = product.seo?.metaDescription || product.shortDescription
  const canonicalUrl = product.seo?.canonicalUrl || `${SITE_URL}/products/${product.slug.current}`
  const shouldIndex = !product.seo?.noIndex

  const imageSource = hasImageAsset(product.seo?.ogImage)
    ? product.seo?.ogImage
    : hasImageAsset(product.heroImage)
      ? product.heroImage
      : undefined
  const ogImageUrl = imageSource
    ? urlFor(imageSource).width(1200).height(630).url()
    : undefined

  return {
    title: metaTitle,
    description: metaDescription,
    keywords: product.seo?.focusKeywords,
    alternates: {
      canonical: canonicalUrl,
    },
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
      title: metaTitle,
      description: metaDescription,
      url: canonicalUrl,
      siteName: 'TechmireSolutions',
      type: 'website',
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              width: 1200,
              height: 630,
              alt: product.heroImage?.alt || product.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  }
}

export default async function ProductSalesPage({
  params,
}: {
  params: { slug: string }
}) {
  const [product, allProducts] = await Promise.all([
    client.fetch<Product | null>(productBySlugQuery, { slug: params.slug }).catch(() => null),
    client.fetch<Product[]>(productsQuery).catch(() => []),
  ])

  if (!product) notFound()

  const relatedProducts = allProducts.filter((p) => p._id !== product._id).slice(0, 3)
  const productUrl = product.seo?.canonicalUrl || `${SITE_URL}/products/${product.slug.current}`
  // Schema.org requires a single ISO 4217 code; tolerate editor input like "USD, GBP"
  const currency =
    (product.softwareSchema?.priceCurrency || '')
      .toUpperCase()
      .match(/[A-Z]{3}/)?.[0] || 'USD'
  const hasHeroImage = hasImageAsset(product.heroImage)

  // Build Schema.org Offer / AggregateOffer when numeric pricing exists
  const numericPlanPrices = (product.pricingPlans || [])
    .map((p) => p.numericPrice)
    .filter((n): n is number => typeof n === 'number' && !Number.isNaN(n))

  let offersSchema: Record<string, unknown> | undefined
  if (numericPlanPrices.length > 1) {
    offersSchema = {
      '@type': 'AggregateOffer',
      lowPrice: Math.min(...numericPlanPrices),
      highPrice: Math.max(...numericPlanPrices),
      offerCount: numericPlanPrices.length,
      priceCurrency: currency,
      availability: 'https://schema.org/InStock',
      url: productUrl,
    }
  } else if (numericPlanPrices.length === 1 || typeof product.softwareSchema?.startingPrice === 'number') {
    const singlePrice = numericPlanPrices[0] ?? product.softwareSchema?.startingPrice
    offersSchema = {
      '@type': 'Offer',
      price: singlePrice,
      priceCurrency: currency,
      availability: 'https://schema.org/InStock',
      url: productUrl,
    }
  }

  const softwareAppSchema: Record<string, unknown> = {
    '@type': 'SoftwareApplication',
    name: product.title,
    description: product.seo?.metaDescription || product.shortDescription,
    url: productUrl,
    applicationCategory: product.softwareSchema?.applicationCategory || 'BusinessApplication',
    operatingSystem: product.softwareSchema?.operatingSystem || 'Web, Cloud',
    ...(product.softwareSchema?.softwareVersion
      ? { softwareVersion: product.softwareSchema.softwareVersion }
      : {}),
    ...(hasHeroImage
      ? { image: urlFor(product.heroImage).width(1200).height(630).url() }
      : {}),
    ...(product.features && product.features.length > 0
      ? { featureList: product.features.map((f) => f.title).join(', ') }
      : {}),
    ...(product.screenshots && product.screenshots.length > 0
      ? {
          screenshot: product.screenshots
            .filter((s) => hasImageAsset(s.image))
            .map((s) => urlFor(s.image).width(1400).url()),
        }
      : {}),
    ...(offersSchema ? { offers: offersSchema } : {}),
    ...(product.softwareSchema?.ratingValue && product.softwareSchema?.ratingCount
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.softwareSchema.ratingValue,
            ratingCount: product.softwareSchema.ratingCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    publisher: {
      '@type': 'Organization',
      name: 'TechmireSolutions',
      url: SITE_URL,
    },
  }

  const graphEntities: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Our Products', item: `${SITE_URL}/products` },
        { '@type': 'ListItem', position: 3, name: product.title, item: productUrl },
      ],
    },
    softwareAppSchema,
  ]

  if (product.faqs && product.faqs.length > 0) {
    graphEntities.push({
      '@type': 'FAQPage',
      mainEntity: product.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    })
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graphEntities,
  }

  const primaryCtaLabel = product.primaryCtaText || 'Book a Live Demo'

  return (
    <article className="bg-dark text-white selection:bg-orange selection:text-white min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ──────────────── 1. Editorial Product Hero ──────────────── */}
      <header className="relative pt-[145px] lg:pt-[165px] pb-20 lg:pb-28 px-8 lg:px-16 border-b border-white/[0.07] overflow-hidden">
        {/* Subtle ambient accent */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-[600px] h-[400px] bg-orange/[0.08] blur-[140px] rounded-full pointer-events-none"
        />

        {/* Semantic Breadcrumb */}
        <nav aria-label="Breadcrumb" className="relative z-10 mb-10">
          <ol className="flex flex-wrap items-center gap-2 text-[12px] text-white/40 font-light">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/products" className="hover:text-white transition-colors">
                Products
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-white/75" aria-current="page">
              {product.title}
            </li>
          </ol>
        </nav>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <FadeUp>
              {product.badge && (
                <span className="inline-block text-[11px] uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full border border-orange/30 bg-orange/10 text-orange font-medium mb-6">
                  {product.badge}
                </span>
              )}

              <h1
                className="text-white font-normal tracking-[-0.025em] leading-[1.03] mb-6"
                style={{ fontSize: 'clamp(44px, 6.2vw, 92px)' }}
              >
                {product.title}
              </h1>

              {product.tagline && (
                <p
                  className="text-white/85 font-[300] leading-[1.3] mb-6"
                  style={{ fontSize: 'clamp(20px, 2.2vw, 30px)' }}
                >
                  {product.tagline}
                </p>
              )}

              <p className="text-[#8a8a8a] text-[16px] font-light leading-[1.8] max-w-2xl mb-10">
                {product.shortDescription}
              </p>

              {/* Conversion CTAs */}
              <div className="flex flex-wrap items-center gap-4">
                {product.primaryCtaLink ? (
                  <Link
                    href={product.primaryCtaLink}
                    className="group inline-flex items-center justify-center gap-3 bg-orange hover:bg-white text-white hover:text-dark text-[13px] font-medium tracking-wide px-8 py-4 rounded-full transition-colors duration-300 min-h-[48px]"
                  >
                    <span>{primaryCtaLabel}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={15}
                      className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                    />
                  </Link>
                ) : (
                  <ProductInquiryModal
                    productTitle={product.title}
                    buttonText={primaryCtaLabel}
                    variant="primary"
                  />
                )}

                {product.demoUrl && (
                  <a
                    href={product.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center justify-center gap-2.5 border border-white/15 hover:border-white/40 bg-white/[0.02] text-white text-[13px] font-medium px-7 py-4 rounded-full transition-colors duration-300 min-h-[48px]"
                  >
                    <span>Launch Live Demo</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={15}
                      className="text-white/60 group-hover:text-orange group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
                    />
                  </a>
                )}
              </div>
            </FadeUp>
          </div>

          {/* Hero Visual / Mockup */}
          {hasHeroImage && product.heroImage && (
            <div className="lg:col-span-5">
              <FadeUp delay={0.15}>
                <div className="relative aspect-[4/3] sm:aspect-[16/11] w-full rounded-[28px] overflow-hidden border border-white/[0.09] bg-[#111]">
                  <Image
                    src={urlFor(product.heroImage).width(1400).height(980).url()}
                    alt={product.heroImage.alt || `${product.title} product overview`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              </FadeUp>
            </div>
          )}
        </div>

        {/* Key Proof Metrics Strip */}
        {product.highlights && product.highlights.length > 0 && (
          <FadeUp delay={0.2}>
            <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 lg:mt-24 pt-12 border-t border-white/[0.07]">
              {product.highlights.map((item, i) => (
                <div key={item._key || i}>
                  <p
                    className="text-white font-normal tracking-tight"
                    style={{ fontSize: 'clamp(28px, 3.2vw, 46px)', lineHeight: 1.1 }}
                  >
                    {item.value}
                  </p>
                  <p className="text-white/45 text-[13px] uppercase tracking-[0.14em] font-light mt-2">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </FadeUp>
        )}
      </header>

      {/* ──────────────── 2. Editorial Overview ──────────────── */}
      {product.overview && product.overview.length > 0 && (
        <section className="py-20 lg:py-28 px-8 lg:px-16 border-b border-white/[0.07]" aria-labelledby="product-overview-heading">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4">
              <FadeUp>
                <span className="text-orange text-[11px] uppercase tracking-[0.22em] font-medium block mb-4">
                  Product Overview
                </span>
                <h2
                  id="product-overview-heading"
                  className="text-white font-normal tracking-[-0.025em] leading-[1.18]"
                  style={{ fontSize: 'clamp(26px, 2.8vw, 42px)' }}
                >
                  Built for performance, clarity, and scale.
                </h2>
              </FadeUp>
            </div>
            <div className="lg:col-span-8 max-w-3xl">
              <FadeUp delay={0.1}>
                <PortableText value={product.overview} components={portableTextComponents} />
              </FadeUp>
            </div>
          </div>
        </section>
      )}

      {/* ──────────────── 3. Core Features Grid ──────────────── */}
      {product.features && product.features.length > 0 && (
        <section className="py-20 lg:py-28 px-8 lg:px-16 border-b border-white/[0.07]" aria-labelledby="product-features-heading">
          <FadeUp>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
              <div>
                <span className="text-orange text-[11px] uppercase tracking-[0.22em] font-medium block mb-4">
                  Capabilities
                </span>
                <h2
                  id="product-features-heading"
                  className="text-white font-normal tracking-[-0.025em] leading-[1.15]"
                  style={{ fontSize: 'clamp(28px, 3.2vw, 48px)' }}
                >
                  Everything your team needs in one platform
                </h2>
              </div>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {product.features.map((feature, i) => {
              const IconComponent = getFeatureIcon(feature.icon)
              return (
                <FadeUp key={feature._key || i} delay={i * 0.05}>
                  <div className="group h-full p-8 sm:p-9 rounded-[24px] border border-white/[0.07] hover:border-white/20 bg-[#0c0c0c] transition-colors duration-300">
                    <div className="w-12 h-12 rounded-full border border-white/10 group-hover:border-orange bg-white/[0.02] group-hover:bg-orange flex items-center justify-center text-orange group-hover:text-white transition-colors duration-300 mb-7">
                      <IconComponent aria-hidden="true" size={20} />
                    </div>
                    <h3 className="text-white text-[20px] font-normal mb-3 tracking-tight">
                      {feature.title}
                    </h3>
                    {feature.description && (
                      <p className="text-[#858585] text-[15px] font-light leading-[1.75]">
                        {feature.description}
                      </p>
                    )}
                  </div>
                </FadeUp>
              )
            })}
          </div>
        </section>
      )}

      {/* ──────────────── 4. Product Modules / Screenshots Showcase ──────────────── */}
      {product.screenshots && product.screenshots.length > 0 && (
        <section className="py-20 lg:py-28 px-8 lg:px-16 border-b border-white/[0.07]" aria-labelledby="product-showcase-heading">
          <FadeUp>
            <div className="mb-16">
              <span className="text-orange text-[11px] uppercase tracking-[0.22em] font-medium block mb-4">
                Inside the Platform
              </span>
              <h2
                id="product-showcase-heading"
                className="text-white font-normal tracking-[-0.025em] leading-[1.15]"
                style={{ fontSize: 'clamp(28px, 3.2vw, 48px)' }}
              >
                Designed around real workflows
              </h2>
            </div>
          </FadeUp>

          <div className="space-y-20 lg:space-y-28">
            {product.screenshots.map((shot, i) => {
              if (!hasImageAsset(shot.image)) return null
              const isReversed = i % 2 === 1
              return (
                <FadeUp key={shot._key || i} delay={0.08}>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
                    <div className={`lg:col-span-7 ${isReversed ? 'lg:order-2' : ''}`}>
                      <div className="relative aspect-[16/10] w-full rounded-[24px] overflow-hidden border border-white/[0.08] bg-[#111]">
                        <Image
                          src={urlFor(shot.image).width(1400).height(875).url()}
                          alt={shot.alt || shot.title || `${product.title} screenshot ${i + 1}`}
                          fill
                          sizes="(max-width: 1024px) 100vw, 58vw"
                          className="object-cover"
                        />
                      </div>
                    </div>

                    <div className={`lg:col-span-5 ${isReversed ? 'lg:order-1' : ''}`}>
                      <span className="text-[12px] font-medium text-orange block mb-4">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {shot.title && (
                        <h3
                          className="text-white font-normal tracking-[-0.02em] mb-4"
                          style={{ fontSize: 'clamp(22px, 2.4vw, 34px)', lineHeight: 1.2 }}
                        >
                          {shot.title}
                        </h3>
                      )}
                      {shot.caption && (
                        <p className="text-[#858585] text-[15.5px] font-light leading-[1.8]">
                          {shot.caption}
                        </p>
                      )}
                    </div>
                  </div>
                </FadeUp>
              )
            })}
          </div>
        </section>
      )}

      {/* ──────────────── 5. How It Works / Onboarding Steps ──────────────── */}
      {product.workflowSteps && product.workflowSteps.length > 0 && (
        <section className="bg-light text-[#0a0a0a] py-20 lg:py-28 px-8 lg:px-16" aria-labelledby="product-workflow-heading">
          <FadeUp>
            <div className="mb-16 max-w-2xl">
              <span className="text-orange text-[11px] uppercase tracking-[0.22em] font-medium block mb-4">
                Deployment &amp; Onboarding
              </span>
              <h2
                id="product-workflow-heading"
                className="text-[#0a0a0a] font-normal tracking-[-0.025em] leading-[1.15]"
                style={{ fontSize: 'clamp(28px, 3.2vw, 48px)' }}
              >
                Go live smoothly in {product.workflowSteps.length} steps
              </h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 border-t border-[#0a0a0a]/10 pt-12">
            {product.workflowSteps.map((step, i) => (
              <FadeUp key={step._key || i} delay={i * 0.06}>
                <div>
                  <span className="inline-block text-[12px] font-medium text-orange mb-4">
                    Step {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-[#0a0a0a] text-[22px] font-normal mb-3 tracking-tight">
                    {step.title}
                  </h3>
                  {step.description && (
                    <p className="text-[#0a0a0a]/60 text-[15px] font-light leading-[1.75]">
                      {step.description}
                    </p>
                  )}
                </div>
              </FadeUp>
            ))}
          </div>
        </section>
      )}

      {/* ──────────────── 6. Pricing & Licensing Plans ──────────────── */}
      {product.pricingPlans && product.pricingPlans.length > 0 && (
        <section id="pricing" className="py-20 lg:py-28 px-8 lg:px-16 border-b border-white/[0.07]" aria-labelledby="product-pricing-heading">
          <FadeUp>
            <div className="max-w-2xl mb-16">
              <span className="text-orange text-[11px] uppercase tracking-[0.22em] font-medium block mb-4">
                Pricing &amp; Editions
              </span>
              <h2
                id="product-pricing-heading"
                className="text-white font-normal tracking-[-0.025em] leading-[1.15] mb-4"
                style={{ fontSize: 'clamp(28px, 3.2vw, 48px)' }}
              >
                {product.pricingHeading || 'Transparent Licensing & Plans'}
              </h2>
              {product.pricingSubheading && (
                <p className="text-[#858585] text-[15.5px] font-light leading-[1.75]">
                  {product.pricingSubheading}
                </p>
              )}
            </div>
          </FadeUp>

          <div
            className={`grid grid-cols-1 ${
              product.pricingPlans.length >= 3
                ? 'lg:grid-cols-3'
                : product.pricingPlans.length === 2
                  ? 'lg:grid-cols-2 max-w-4xl'
                  : 'max-w-xl'
            } gap-8`}
          >
            {product.pricingPlans.map((plan, i) => (
              <FadeUp key={plan._key || i} delay={i * 0.06}>
                <div
                  className={`h-full flex flex-col justify-between p-8 sm:p-10 rounded-[28px] border transition-colors duration-300 ${
                    plan.isPopular
                      ? 'border-orange/60 bg-[#111111]'
                      : 'border-white/[0.07] bg-[#0c0c0c]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <h3 className="text-white text-[20px] font-normal">{plan.name}</h3>
                      {plan.isPopular && (
                        <span className="text-[10px] uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-orange text-white font-medium">
                          Popular
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2 mb-4">
                      <span
                        className="text-white font-normal tracking-tight"
                        style={{ fontSize: 'clamp(34px, 3.6vw, 48px)', lineHeight: 1 }}
                      >
                        {plan.price}
                      </span>
                      {plan.billingPeriod && (
                        <span className="text-white/45 text-[14px] font-light">
                          {plan.billingPeriod}
                        </span>
                      )}
                    </div>

                    {plan.description && (
                      <p className="text-[#858585] text-[14.5px] font-light leading-relaxed mb-8">
                        {plan.description}
                      </p>
                    )}

                    {plan.features && plan.features.length > 0 && (
                      <ul className="space-y-3.5 pt-6 border-t border-white/[0.07] mb-10">
                        {plan.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-[14.5px] text-white/75 font-light">
                            <Check aria-hidden="true" size={16} className="text-orange shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    {plan.ctaLink ? (
                      <a
                        href={plan.ctaLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group w-full inline-flex items-center justify-center gap-2 text-[13px] font-medium px-6 py-3.5 rounded-full transition-colors duration-300 min-h-[46px] ${
                          plan.isPopular
                            ? 'bg-orange hover:bg-white text-white hover:text-dark'
                            : 'border border-white/15 hover:border-white bg-white/[0.03] hover:bg-white text-white hover:text-dark'
                        }`}
                      >
                        <span>{plan.ctaText || 'Get Started'}</span>
                        <ArrowUpRight aria-hidden="true" size={14} />
                      </a>
                    ) : (
                      <ProductInquiryModal
                        productTitle={product.title}
                        planName={plan.name}
                        buttonText={plan.ctaText || 'Get Started'}
                        variant={plan.isPopular ? 'primary' : 'card'}
                      />
                    )}
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </section>
      )}

      {/* ──────────────── 7. Frequently Asked Questions (SEO Rich Snippets) ──────────────── */}
      {product.faqs && product.faqs.length > 0 && (
        <section className="py-20 lg:py-28 px-8 lg:px-16 border-b border-white/[0.07]" aria-labelledby="product-faq-heading">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-4">
              <FadeUp>
                <span className="text-orange text-[11px] uppercase tracking-[0.22em] font-medium block mb-4">
                  FAQs
                </span>
                <h2
                  id="product-faq-heading"
                  className="text-white font-normal tracking-[-0.025em] leading-[1.15] mb-4"
                  style={{ fontSize: 'clamp(28px, 3vw, 44px)' }}
                >
                  Common questions about {product.title}
                </h2>
                <p className="text-[#858585] text-[15px] font-light leading-relaxed">
                  Have a specific technical, security, or integration question? Reach out directly to our product engineers.
                </p>
              </FadeUp>
            </div>

            <div className="lg:col-span-8">
              <FadeUp delay={0.1}>
                <ProductFaqAccordion faqs={product.faqs} />
              </FadeUp>
            </div>
          </div>
        </section>
      )}

      {/* ──────────────── 8. Related Software Products (Internal Linking SEO) ──────────────── */}
      {relatedProducts.length > 0 && (
        <section className="py-20 lg:py-24 px-8 lg:px-16 border-b border-white/[0.07]" aria-labelledby="related-products-heading">
          <div className="flex items-center justify-between gap-4 mb-12">
            <h2
              id="related-products-heading"
              className="text-white font-normal tracking-[-0.02em]"
              style={{ fontSize: 'clamp(22px, 2.5vw, 36px)' }}
            >
              More Software by Techmire
            </h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] text-white/50 hover:text-white transition-colors min-h-[44px]"
            >
              <span>All Products</span>
              <ArrowUpRight aria-hidden="true" size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <Link
                key={rel._id}
                href={`/products/${rel.slug.current}`}
                className="group p-7 rounded-[22px] border border-white/[0.07] hover:border-white/20 bg-[#0c0c0c] transition-colors duration-300 flex flex-col justify-between gap-6"
              >
                <div>
                  {rel.badge && (
                    <span className="inline-block text-[10px] uppercase tracking-[0.15em] text-orange mb-3">
                      {rel.badge}
                    </span>
                  )}
                  <h3 className="text-white group-hover:text-orange text-[20px] font-normal transition-colors mb-2">
                    {rel.title}
                  </h3>
                  <p className="text-[#858585] text-[14px] font-light line-clamp-2">
                    {rel.shortDescription}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.15em] text-white/55 group-hover:text-white transition-colors">
                  Explore <ArrowUpRight aria-hidden="true" size={13} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ──────────────── 9. High-Converting Sales CTA ──────────────── */}
      <section className="relative py-28 lg:py-36 px-8 lg:px-16 overflow-hidden bg-orange text-white">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="max-w-3xl">
            <FadeUp>
              <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-white/80 font-medium mb-4">
                Ready to Deploy
              </span>
              <h2
                className="text-white font-[200] leading-[1.02] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(38px, 5.5vw, 76px)' }}
              >
                See {product.title} in action for your business.
              </h2>
            </FadeUp>
          </div>

          <FadeUp delay={0.15}>
            <div className="flex flex-wrap items-center gap-4">
              {product.primaryCtaLink ? (
                <Link
                  href={product.primaryCtaLink}
                  className="group inline-flex items-center justify-center gap-3 bg-dark hover:bg-white text-white hover:text-dark text-[12px] uppercase tracking-[0.18em] font-medium px-9 py-4.5 rounded-full transition-colors duration-300 min-h-[48px]"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowUpRight aria-hidden="true" size={15} />
                </Link>
              ) : (
                <ProductInquiryModal
                  productTitle={product.title}
                  buttonText={primaryCtaLabel}
                  variant="dark"
                />
              )}
            </div>
          </FadeUp>
        </div>
      </section>
    </article>
  )
}
