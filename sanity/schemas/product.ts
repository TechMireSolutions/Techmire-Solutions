import { defineField, defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'

export default defineType({
  name: 'product',
  title: 'Software Product',
  type: 'document',
  orderings: [orderRankOrdering],
  groups: [
    { name: 'general', title: 'General & Hero', default: true },
    { name: 'content', title: 'Features & Showcase' },
    { name: 'pricing', title: 'Pricing & Plans' },
    { name: 'faq', title: 'FAQs' },
    { name: 'seo', title: 'SEO & Rich Snippets' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Product Name',
      type: 'string',
      group: 'general',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'general',
      description: 'Generates /products/<slug>',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'isPublished',
      title: 'Show in Menu & Live Site',
      type: 'boolean',
      group: 'general',
      description: 'Toggle off to hide this product from the "Our Products" menu and public pages.',
      initialValue: true,
    }),
    defineField({
      name: 'badge',
      title: 'Category / Badge',
      type: 'string',
      group: 'general',
      description: 'e.g. Cloud ERP, SaaS Platform, POS System, AI Solution',
    }),
    defineField({
      name: 'tagline',
      title: 'Hero Tagline / Subheadline',
      type: 'string',
      group: 'general',
      description: 'Compelling conversion headline displayed beneath or alongside the product title.',
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short Description',
      type: 'text',
      rows: 3,
      group: 'general',
      description: 'Concise value proposition shown in the submenu, product cards, and fallback SEO description.',
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: 'heroImage',
      title: 'Product Hero / Mockup Image',
      type: 'image',
      group: 'general',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text (Important for Image SEO)',
          type: 'string',
        }),
      ],
    }),
    defineField({
      name: 'primaryCtaText',
      title: 'Primary CTA Button Label',
      type: 'string',
      group: 'general',
      initialValue: 'Book a Live Demo',
    }),
    defineField({
      name: 'primaryCtaLink',
      title: 'Primary CTA External/Custom URL (Optional)',
      type: 'string',
      group: 'general',
      description: 'Leave blank to open the built-in Product Demo / Sales Inquiry modal.',
    }),
    defineField({
      name: 'demoUrl',
      title: 'Live Demo / Preview URL (Optional)',
      type: 'url',
      group: 'general',
      description: 'Optional secondary button linking to an interactive demo or live preview.',
    }),
    defineField({
      name: 'highlights',
      title: 'Key Metrics / Proof Stats',
      type: 'array',
      group: 'general',
      description: 'e.g. "99.9% Uptime", "3x Faster Checkout", "24/7 Priority Support"',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'value', title: 'Metric / Value', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'label', title: 'Label', type: 'string', validation: (Rule) => Rule.required() }),
          ],
          preview: {
            select: { title: 'value', subtitle: 'label' },
          },
        },
      ],
    }),
    defineField({
      name: 'overview',
      title: 'Detailed Product Overview',
      type: 'array',
      group: 'content',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({ name: 'alt', title: 'Alt Text', type: 'string' }),
            defineField({ name: 'caption', title: 'Caption', type: 'string' }),
          ],
        },
      ],
    }),
    defineField({
      name: 'features',
      title: 'Core Features',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Feature Title', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'description', title: 'Description', type: 'text', rows: 3 }),
            defineField({
              name: 'icon',
              title: 'Lucide Icon Name',
              type: 'string',
              description: 'e.g. Zap, Shield, BarChart3, Layers, Cpu, Lock, Globe, Users, Database, Sparkles, Rocket, CheckCircle',
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'icon' },
          },
        },
      ],
    }),
    defineField({
      name: 'screenshots',
      title: 'Product Modules / Screenshots Showcase',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Module / Screen Title', type: 'string' }),
            defineField({ name: 'caption', title: 'Description / Caption', type: 'text', rows: 3 }),
            defineField({
              name: 'image',
              title: 'Screenshot Image',
              type: 'image',
              options: { hotspot: true },
              validation: (Rule) => Rule.required(),
            }),
            defineField({ name: 'alt', title: 'Image Alt Text (SEO)', type: 'string' }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'caption', media: 'image' },
          },
        },
      ],
    }),
    defineField({
      name: 'workflowSteps',
      title: 'How It Works / Onboarding Steps',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'title', title: 'Step Title', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'description', title: 'Step Description', type: 'text', rows: 3 }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'description' },
          },
        },
      ],
    }),
    defineField({
      name: 'pricingHeading',
      title: 'Pricing Section Heading',
      type: 'string',
      group: 'pricing',
      initialValue: 'Transparent Licensing & Plans',
    }),
    defineField({
      name: 'pricingSubheading',
      title: 'Pricing Section Subtitle',
      type: 'text',
      rows: 2,
      group: 'pricing',
    }),
    defineField({
      name: 'pricingPlans',
      title: 'Pricing Plans / Tiers',
      type: 'array',
      group: 'pricing',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'name', title: 'Plan Name', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({
              name: 'price',
              title: 'Display Price',
              type: 'string',
              description: 'e.g. "$49", "PKR 15,000", or "Custom"',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'numericPrice',
              title: 'Numeric Price (for Google Schema Offer)',
              type: 'number',
              description: 'Optional numeric amount (e.g. 49) for Google Rich Result pricing schema.',
            }),
            defineField({
              name: 'billingPeriod',
              title: 'Billing Period',
              type: 'string',
              description: 'e.g. "/ month", "/ year", "one-time license"',
            }),
            defineField({ name: 'description', title: 'Plan Summary', type: 'text', rows: 2 }),
            defineField({
              name: 'features',
              title: 'Included Features',
              type: 'array',
              of: [{ type: 'string' }],
            }),
            defineField({
              name: 'isPopular',
              title: 'Highlight as Recommended / Most Popular',
              type: 'boolean',
              initialValue: false,
            }),
            defineField({
              name: 'ctaText',
              title: 'Button Label',
              type: 'string',
              initialValue: 'Get Started',
            }),
            defineField({
              name: 'ctaLink',
              title: 'Custom Checkout / Signup Link (Optional)',
              type: 'url',
              description: 'Leave blank to open the sales inquiry modal pre-filled with this plan.',
            }),
          ],
          preview: {
            select: { title: 'name', subtitle: 'price' },
          },
        },
      ],
    }),
    defineField({
      name: 'faqs',
      title: 'Frequently Asked Questions (Generates Google FAQ Rich Results)',
      type: 'array',
      group: 'faq',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'question', title: 'Question', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'answer', title: 'Answer', type: 'text', rows: 4, validation: (Rule) => Rule.required() }),
          ],
          preview: {
            select: { title: 'question', subtitle: 'answer' },
          },
        },
      ],
    }),
    defineField({
      name: 'seo',
      title: 'Search Engine Optimization (SEO)',
      type: 'object',
      group: 'seo',
      fields: [
        defineField({
          name: 'metaTitle',
          title: 'Meta Title',
          type: 'string',
          description: 'Ideal length: 50–60 characters. Defaults to Product Name + Tagline.',
          validation: (Rule) => Rule.max(70).warning('Keep meta titles under 60–70 characters for best SERP display.'),
        }),
        defineField({
          name: 'metaDescription',
          title: 'Meta Description',
          type: 'text',
          rows: 3,
          description: 'Ideal length: 120–160 characters. Defaults to Short Description.',
          validation: (Rule) => Rule.max(170).warning('Keep meta descriptions under 160 characters for best SERP display.'),
        }),
        defineField({
          name: 'focusKeywords',
          title: 'Target SEO Keywords',
          type: 'array',
          of: [{ type: 'string' }],
          options: { layout: 'tags' },
          description: 'Press Enter after each keyword phrase (e.g. "POS software Pakistan", "cloud inventory system").',
        }),
        defineField({
          name: 'canonicalUrl',
          title: 'Custom Canonical URL (Optional)',
          type: 'url',
          description: 'Leave empty to use https://techmiresolutions.com/products/<slug>',
        }),
        defineField({
          name: 'ogImage',
          title: 'OpenGraph / Social Share Image (1200×630)',
          type: 'image',
          options: { hotspot: true },
          description: 'Defaults to Product Hero Image if left blank.',
        }),
        defineField({
          name: 'noIndex',
          title: 'Hide from Search Engines (noindex)',
          type: 'boolean',
          initialValue: false,
        }),
      ],
    }),
    defineField({
      name: 'softwareSchema',
      title: 'Google SoftwareApplication Structured Data',
      type: 'object',
      group: 'seo',
      description: 'Powers rich software snippets in Google Search.',
      fields: [
        defineField({
          name: 'applicationCategory',
          title: 'Application Category',
          type: 'string',
          initialValue: 'BusinessApplication',
          options: {
            list: [
              { title: 'Business Application', value: 'BusinessApplication' },
              { title: 'Finance Application', value: 'FinanceApplication' },
              { title: 'Developer Application', value: 'DeveloperApplication' },
              { title: 'Educational Application', value: 'EducationalApplication' },
              { title: 'Design Application', value: 'DesignApplication' },
              { title: 'Health Application', value: 'HealthApplication' },
              { title: 'Web Application', value: 'WebApplication' },
            ],
          },
        }),
        defineField({
          name: 'operatingSystem',
          title: 'Supported Platforms / OS',
          type: 'string',
          initialValue: 'Web, Windows, macOS, iOS, Android',
        }),
        defineField({
          name: 'priceCurrency',
          title: 'Price Currency (ISO 4217)',
          type: 'string',
          initialValue: 'USD',
          description: 'e.g. USD, PKR, GBP, AED',
        }),
        defineField({
          name: 'startingPrice',
          title: 'Starting Numeric Price (Optional)',
          type: 'number',
          description: 'Used in Schema.org Offer if individual plan numeric prices are not set.',
        }),
        defineField({
          name: 'softwareVersion',
          title: 'Current Version (Optional)',
          type: 'string',
        }),
        defineField({
          name: 'ratingValue',
          title: 'Average Customer Rating (Optional, 1–5)',
          type: 'number',
          validation: (Rule) => Rule.min(1).max(5),
        }),
        defineField({
          name: 'ratingCount',
          title: 'Total Rating / Review Count (Optional)',
          type: 'number',
          validation: (Rule) => Rule.min(1).integer(),
        }),
      ],
    }),
    orderRankField({ type: 'product' }),
  ],
  preview: {
    select: {
      title: 'title',
      badge: 'badge',
      isPublished: 'isPublished',
      media: 'heroImage',
    },
    prepare({ title, badge, isPublished, media }) {
      const status = isPublished === false ? 'Hidden' : 'Live'
      return {
        title,
        subtitle: badge ? `${badge} · ${status}` : status,
        media,
      }
    },
  },
})
