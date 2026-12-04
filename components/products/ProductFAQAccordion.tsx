'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ProductFAQ } from '@/sanity/lib/types'

export default function ProductFaqAccordion({ faqs }: { faqs: ProductFAQ[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
      {faqs.map((faq, idx) => {
        const isOpen = openIndex === idx
        const panelId = `faq-panel-${faq._key || idx}`
        const buttonId = `faq-btn-${faq._key || idx}`

        return (
          <div key={faq._key || idx} className="py-2">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full flex items-center justify-between gap-6 py-5 text-left group min-h-[52px]"
              >
                <span className="text-white/90 group-hover:text-white font-normal text-[18px] sm:text-[21px] leading-snug transition-colors">
                  {faq.question}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                    isOpen
                      ? 'border-orange bg-orange text-white'
                      : 'border-white/10 text-white/50 group-hover:border-white/30 group-hover:text-white'
                  }`}
                >
                  {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-6 pr-12 text-[15px] leading-[1.75] text-[#8f8f8f] font-light whitespace-pre-line">
                    {faq.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
