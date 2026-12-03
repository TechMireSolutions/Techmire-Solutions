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
    const rate = checkRateLimit(`contact:${ip}`, 5, 60_000)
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
    const subject = normalizeField(body?.subject, 200) || 'General Inquiry'
    const message = normalizeField(body?.message, 5000)

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 })
    }

    const settings = await client.fetch(siteSettingsQuery).catch(() => null)
    const receiverEmail = settings?.receiverEmail || settings?.email || 'connect@techmiresolutions.com'

    if (isSmtpConfigured()) {
      const transporter = createSmtpTransporter()
      const safeName = escapeHtml(name)
      const safeEmail = escapeHtml(email)
      const safeSubject = escapeHtml(subject)
      const safeMessage = escapeHtml(message)
      const headerSubject = sanitizeHeaderValue(subject)

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: receiverEmail,
        replyTo: sanitizeHeaderValue(email),
        subject: `Contact Form: ${headerSubject}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
            <h2 style="color: #333; margin-top: 0;">New Contact Message</h2>
            <p style="color: #555; font-size: 14px;">You have received a new message from the contact form.</p>
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0 0 10px 0;"><strong>From:</strong> ${safeName} (<a href="mailto:${safeEmail}">${safeEmail}</a>)</p>
              <p style="margin: 0 0 10px 0;"><strong>Subject:</strong> ${safeSubject}</p>
            </div>
            <h3 style="color: #333; margin-bottom: 10px;">Message:</h3>
            <div style="white-space: pre-wrap; color: #444; background-color: #f9f9f9; padding: 15px; border-radius: 6px;">${safeMessage}</div>
          </div>
        `,
      })
    }

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    console.error('SMTP Error:', err)
    const message = err instanceof Error ? err.message : 'Failed to send message'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
