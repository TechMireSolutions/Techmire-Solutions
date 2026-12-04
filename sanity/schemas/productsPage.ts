import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'productsPage',
  title: 'Products Page',
  type: 'document',
  fields: [
    defineField({
      name: 'hero',
      title: 'Hero Section',
      type: 'object',
      fields: [
        defineField({ name: 'overline', title: 'Overline', type: 'string', initialValue: 'Software Products' }),
        defineField({ name: 'title', title: 'Title', type: 'string', initialValue: 'Our Products' }),
        defineField({
          name: 'subtitle',
          title: 'Subtitle',
          type: 'text',
          rows: 2,
          initialValue: 'Production-ready software platforms engineered by Techmire Solutions to automate, scale, and accelerate modern businesses.',
        }),
      ],
    }),
    defineField({
      name: 'cta',
      title: 'Bottom CTA Section',
      type: 'object',
      fields: [
        defineField({ name: 'title', title: 'Heading', type: 'string', initialValue: 'Need a tailored deployment or custom enterprise build?' }),
        defineField({ name: 'buttonText', title: 'Button Label', type: 'string', initialValue: 'Talk to Product Sales' }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'SEO Settings',
      type: 'object',
      fields: [
        defineField({ name: 'metaTitle', title: 'Meta Title', type: 'string' }),
        defineField({ name: 'metaDescription', title: 'Meta Description', type: 'text', rows: 3 }),
        defineField({ name: 'focusKeywords', title: 'Focus Keywords', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
        defineField({ name: 'ogImage', title: 'OG Image', type: 'image' }),
      ],
    }),
  ],
  preview: {
    prepare: () => ({ title: 'Products Page Content' }),
  },
})
