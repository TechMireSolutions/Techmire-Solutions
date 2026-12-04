import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './sanity/schemas'
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list'

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET!

export default defineConfig({
  basePath: '/studio',
  projectId,
  dataset,
  title: 'TechmireSolutions CMS',
  schema: { types: schemaTypes },
  plugins: [
    structureTool({
      structure: (S, context) =>
        S.list()
          .title('Content')
          .items([
            S.listItem().title('Site Settings').id('siteSettings')
              .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
            S.listItem().title('Homepage').id('homepage')
              .child(S.document().schemaType('homepage').documentId('homepage')),
            S.listItem().title('About Page').id('aboutPage')
              .child(S.document().schemaType('aboutPage').documentId('aboutPage')),
            S.listItem().title('Team Page').id('teamPage')
              .child(S.document().schemaType('teamPage').documentId('teamPage')),
            S.listItem().title('Services Page').id('servicesPage')
              .child(S.document().schemaType('servicesPage').documentId('servicesPage')),
            S.listItem().title('Products Page').id('productsPage')
              .child(S.document().schemaType('productsPage').documentId('productsPage')),
            S.listItem().title('Contact Page').id('contactPage')
              .child(S.document().schemaType('contactPage').documentId('contactPage')),
            S.listItem().title('Academy Page').id('academyPage')
              .child(S.document().schemaType('academyPage').documentId('academyPage')),
            S.divider(),
            orderableDocumentListDeskItem({ type: 'product', title: 'Our Products', S, context }),
            S.documentTypeListItem('service').title('Services'),
            orderableDocumentListDeskItem({ type: 'teamMember', title: 'Team Members', S, context }),
            S.documentTypeListItem('clientLogo').title('Client Logos'),
            S.documentTypeListItem('blogPost').title('Blog Posts'),
            orderableDocumentListDeskItem({ type: 'academyCourse', title: 'Academy Courses', S, context }),
            S.documentTypeListItem('promiseItem').title('Promise Items'),
            S.documentTypeListItem('valuePillar').title('Value Pillars'),
            S.divider(),
            S.documentTypeListItem('quoteRequest').title('Quote Requests'),
          ]),
    }),
    visionTool(),
  ],
})
