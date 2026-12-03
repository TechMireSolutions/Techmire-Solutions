import { NextRequest } from 'next/server'
import nodemailer from 'nodemailer'

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] || char)
}

export function sanitizeHeaderValue(input: string): string {
  return input.replace(/[\r\n]+/g, ' ').trim()
}

export function normalizeField(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

const EMAIL_REGEX = /^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]{2,}$/

export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= 254 && EMAIL_REGEX.test(email)
}

interface RateLimitBucket {
  timestamps: number[]
}

const rateLimitStore = new Map<string, RateLimitBucket>()
let lastCleanup = Date.now()

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown'
}

export function checkRateLimit(
  key: string,
  limit = 5,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now()

  // Periodically prune stale buckets to bound memory usage
  if (now - lastCleanup > windowMs * 2) {
    rateLimitStore.forEach((bucket, bucketKey) => {
      const active = bucket.timestamps.filter((t) => now - t < windowMs)
      if (active.length === 0) {
        rateLimitStore.delete(bucketKey)
      } else {
        bucket.timestamps = active
      }
    })
    lastCleanup = now
  }

  const existing = rateLimitStore.get(key)
  const activeTimestamps = existing
    ? existing.timestamps.filter((t) => now - t < windowMs)
    : []

  if (activeTimestamps.length >= limit) {
    const oldest = activeTimestamps[0]
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000))
    rateLimitStore.set(key, { timestamps: activeTimestamps })
    return { allowed: false, retryAfterSeconds }
  }

  activeTimestamps.push(now)
  rateLimitStore.set(key, { timestamps: activeTimestamps })
  return { allowed: true, retryAfterSeconds: 0 }
}

export function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
}

export function createSmtpTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587
  const allowSelfSigned = process.env.SMTP_ALLOW_SELF_SIGNED === 'true'

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: !allowSelfSigned,
    },
  })
}
