import { NextRequest, NextResponse } from 'next/server'
import { client } from '@/sanity/lib/client'
import { siteSettingsQuery } from '@/sanity/lib/queries'
import {
  checkRateLimit,
  createSmtpTransporter,
  escapeHtml,
  getClientIp,
  isSmtpConfigured,
  isValidEmail,
  normalizeField,
  sanitizeHeaderValue,
} from '@/lib/form-security'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req)
    const rate = checkRateLimit(`quote:${ip}`, 5, 60_000)
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again in a minute.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      )
    }

    const body = await req.json()

    // Honeypot field check: silently accept if filled by automated bots
    if (typeof body?.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ success: true })
    }

    const name = normalizeField(body?.name, 120)
    const email = normalizeField(body?.email, 254)
    const phone = normalizeField(body?.phone, 40)
    const service = normalizeField(body?.service, 120)
    const budget = normalizeField(body?.budget, 80)
    const description = normalizeField(body?.description, 5000)

    if (!name || !email || !description) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
    }

    const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
    const token = process.env.SANITY_API_TOKEN

    // Save to Sanity only if real credentials are configured
    if (projectId && token && /^[a-z0-9-]+$/.test(projectId)) {
      const { createClient } = await import('@sanity/client')
      const sanityClient = createClient({
        projectId,
        dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
        apiVersion: '2024-01-01',
        token,
        useCdn: false,
      })
      await sanityClient.create({
        _type: 'quoteRequest',
        name,
        email,
        phone,
        service,
        budget,
        description,
        submittedAt: new Date().toISOString(),
      })
    }

    const settings = await client.fetch(siteSettingsQuery).catch(() => null)
    const receiverEmail = settings?.receiverEmail || settings?.email || 'connect@techmiresolutions.com'

    // Send email via SMTP
    if (isSmtpConfigured()) {
      const transporter = createSmtpTransporter()
      const isEnrollment = service === 'Academy Enrollment'
      const isProductInquiry = service.startsWith('Product Inquiry:')
      const headerName = sanitizeHeaderValue(name)
      const headerService = sanitizeHeaderValue(service)
      const emailSubject = isEnrollment
        ? `Academy Enrollment: ${headerName}`
        : isProductInquiry
          ? `${headerService} — ${headerName}`
          : `New Quote Request: ${headerName}`

      const emailHeading = isEnrollment
        ? 'New Academy Enrollment'
        : isProductInquiry
          ? 'New Product Sales Inquiry'
          : 'New Quote Request'

      const safeName = escapeHtml(name)
      const safeEmail = escapeHtml(email)
      const safePhone = escapeHtml(phone || 'N/A')
      const safeService = escapeHtml(service || 'N/A')
      const safeBudget = escapeHtml(budget || 'N/A')
      const safeDescription = escapeHtml(description)

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: receiverEmail,
        replyTo: sanitizeHeaderValue(email),
        subject: emailSubject,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
            <h2 style="color: #333; margin-top: 0;">${emailHeading}</h2>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0 0 10px 0;"><strong>Name:</strong> ${safeName}</p>
              <p style="margin: 0 0 10px 0;"><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
              <p style="margin: 0 0 10px 0;"><strong>Phone:</strong> ${safePhone}</p>
              <p style="margin: 0 0 10px 0;"><strong>${isProductInquiry ? 'Product:' : 'Service/Course:'}</strong> ${safeService}</p>
              ${!isEnrollment ? `<p style="margin: 0 0 10px 0;"><strong>${isProductInquiry ? 'Plan / Tier:' : 'Budget:'}</strong> ${safeBudget}</p>` : ''}
            </div>
            <h3 style="color: #333; margin-bottom: 10px;">${isEnrollment || isProductInquiry ? 'Details:' : 'Project Description:'}</h3>
            <div style="white-space: pre-wrap; color: #444; background-color: #f9f9f9; padding: 15px; border-radius: 6px;">${safeDescription}</div>
          </div>
        `,
      })
    }

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    console.error('SMTP Error:', err)
    const message = err instanceof Error ? err.message : 'Failed to process request'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
