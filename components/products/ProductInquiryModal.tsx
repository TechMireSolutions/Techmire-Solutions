'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface ProductInquiryModalProps {
  productTitle: string
  planName?: string
  buttonText?: string
  variant?: 'primary' | 'outline' | 'card' | 'dark'
}

export default function ProductInquiryModal({
  productTitle,
  planName,
  buttonText = 'Book a Live Demo',
  variant = 'primary',
}: ProductInquiryModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    notes: '',
    website: '',
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const openModal = () => {
    setStatus('idle')
    setErrorMsg('')
    setIsOpen(true)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')

    const details = [
      `Product: ${productTitle}`,
      planName ? `Selected Plan: ${planName}` : null,
      form.company ? `Company / Organization: ${form.company}` : null,
      form.notes ? `Requirements / Notes:\n${form.notes}` : 'Requested a live product demo & sales consultation.',
    ]
      .filter(Boolean)
      .join('\n')

    try {
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          service: `Product Inquiry: ${productTitle}`,
          budget: planName || 'Product Licensing / Demo',
          description: details,
          website: form.website,
        }),
      })

      if (res.ok) {
        setStatus('success')
        setForm({ name: '', email: '', phone: '', company: '', notes: '', website: '' })
      } else {
        const data = await res.json().catch(() => null)
        setErrorMsg(data?.error || 'Unable to submit request. Please try again.')
        setStatus('error')
      }
    } catch {
      setErrorMsg('Unable to submit request. Please try again.')
      setStatus('error')
    }
  }

  const buttonClasses = {
    primary:
      'group inline-flex items-center justify-center gap-3 bg-orange hover:bg-white text-white hover:text-dark text-[13.5px] font-medium px-8 py-4 rounded-pill transition-colors duration-300 min-h-[48px]',
    outline:
      'group inline-flex items-center justify-center gap-3 border border-white/15 hover:border-white/40 bg-transparent text-white text-[13.5px] font-medium px-8 py-4 rounded-pill transition-colors duration-300 min-h-[48px]',
    card:
      'group w-full inline-flex items-center justify-center gap-2.5 bg-white hover:bg-orange text-dark hover:text-white text-[13.5px] font-medium px-6 py-4 rounded-pill transition-colors duration-300 min-h-[48px]',
    dark:
      'group inline-flex items-center justify-center gap-3 bg-dark hover:bg-white text-white hover:text-dark text-[13px] uppercase tracking-[0.16em] font-medium px-9 py-4 rounded-pill transition-colors duration-300 min-h-[48px]',
  }[variant]

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-inquiry-heading"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[540px] max-h-[90vh] overflow-y-auto bg-[#0f0f0f] border border-white/10 p-8 sm:p-10 rounded-3xl"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close inquiry dialog"
              className="absolute top-5 right-5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/5 text-white/45 hover:text-white transition-colors"
            >
              <X aria-hidden="true" size={18} />
            </button>

            {status === 'success' ? (
              <div className="py-8">
                <div className="w-12 h-12 rounded-full bg-orange/15 border border-orange/30 flex items-center justify-center text-orange text-lg mb-6">
                  ✓
                </div>
                <h3 id="product-inquiry-heading" className="text-white font-normal text-2xl mb-3">
                  Request Received
                </h3>
                <p className="text-white/55 text-[15px] font-light leading-relaxed mb-8">
                  Thank you for your interest in <strong className="text-white font-medium">{productTitle}</strong>
                  {planName ? ` (${planName})` : ''}. Our product sales specialists will reach out shortly to schedule your walkthrough.
                </p>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center justify-center bg-white hover:bg-orange text-dark hover:text-white text-[13px] font-medium px-7 py-3.5 rounded-pill transition-colors min-h-[44px]"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <span className="text-[11px] uppercase tracking-[0.2em] text-orange font-medium block mb-2">
                  Product Sales &amp; Demo
                </span>
                <h3 id="product-inquiry-heading" className="text-white font-normal text-2xl sm:text-3xl pr-10 mb-2">
                  {productTitle}
                </h3>
                <p className="text-white/45 text-[14px] font-light mb-7">
                  {planName
                    ? `Inquiring about ${planName}. Fill in your details and our team will get you set up.`
                    : 'Schedule a personalized walkthrough or get licensing details tailored to your team.'}
                </p>

                <form onSubmit={submit} className="space-y-5">
                  <input
                    type="text"
                    name="website"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pi-name" className="block text-[11px] uppercase tracking-[0.15em] text-white/40 mb-2">
                        Full Name *
                      </label>
                      <input
                        id="pi-name"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="John Smith"
                        className="w-full bg-white/[0.03] border border-white/10 focus:border-orange rounded-xl px-4 py-3 text-white text-[14px] placeholder-white/20 focus:outline-none transition-colors min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pi-email" className="block text-[11px] uppercase tracking-[0.15em] text-white/40 mb-2">
                        Work Email *
                      </label>
                      <input
                        id="pi-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="john@company.com"
                        className="w-full bg-white/[0.03] border border-white/10 focus:border-orange rounded-xl px-4 py-3 text-white text-[14px] placeholder-white/20 focus:outline-none transition-colors min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="pi-phone" className="block text-[11px] uppercase tracking-[0.15em] text-white/40 mb-2">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="pi-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+92 300 1234567"
                        className="w-full bg-white/[0.03] border border-white/10 focus:border-orange rounded-xl px-4 py-3 text-white text-[14px] placeholder-white/20 focus:outline-none transition-colors min-h-[44px]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pi-company" className="block text-[11px] uppercase tracking-[0.15em] text-white/40 mb-2">
                        Company Name
                      </label>
                      <input
                        id="pi-company"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="Acme Corp"
                        className="w-full bg-white/[0.03] border border-white/10 focus:border-orange rounded-xl px-4 py-3 text-white text-[14px] placeholder-white/20 focus:outline-none transition-colors min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="pi-notes" className="block text-[11px] uppercase tracking-[0.15em] text-white/40 mb-2">
                      Team Size or Requirements
                    </label>
                    <textarea
                      id="pi-notes"
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Tell us briefly about your workflow or questions..."
                      className="w-full bg-white/[0.03] border border-white/10 focus:border-orange rounded-xl px-4 py-3 text-white text-[14px] placeholder-white/20 focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  {status === 'error' && (
                    <p role="alert" className="text-red-400 text-[13px]">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full bg-orange hover:bg-white text-white hover:text-dark font-medium text-[14px] py-4 rounded-pill transition-colors duration-300 disabled:opacity-50 min-h-[48px]"
                  >
                    {status === 'loading' ? 'Sending Request...' : buttonText}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )

  return (
    <>
      <button type="button" onClick={openModal} className={buttonClasses}>
        <span>{buttonText}</span>
        <span className="relative overflow-hidden inline-flex w-3.5 h-3.5 items-center justify-center" aria-hidden="true">
          <ArrowUpRight
            size={14}
            className="absolute transition-transform duration-300 ease-out group-hover:translate-x-3 group-hover:-translate-y-3"
          />
          <ArrowUpRight
            size={14}
            className="absolute -translate-x-3 translate-y-3 transition-transform duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0"
          />
        </span>
      </button>

      {mounted && createPortal(modalContent, document.body)}
    </>
  )
}
