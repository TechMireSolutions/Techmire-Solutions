'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, ChevronDown, X } from 'lucide-react'
import LogoMark from '@/components/ui/LogoMark'
import MagneticButton from '@/components/ui/MagneticButton'
import type { ProductNavItem } from '@/sanity/lib/types'

const SOCIAL = [
  { label: 'LinkedIn',  href: 'https://linkedin.com/company/techmiresolutions' },
  { label: 'Twitter',   href: 'https://twitter.com/techmiresolutions' },
  { label: 'Instagram', href: 'https://instagram.com/techmiresolutions' },
]

interface NavbarProps {
  logoUrl?: string | null
  products?: ProductNavItem[]
}

/* ── Reusable nav link with underline-grow ── */
function NavLink({ href, children, onClick }: {
  href: string
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <div className="group relative">
      <Link
        href={href}
        onClick={onClick}
        className="text-[15px] font-medium tracking-wide text-white/70 hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)] leading-none no-underline block transition-all duration-300 min-h-[44px] flex items-center"
      >
        {children}
      </Link>
      <span className="absolute bottom-0 left-0 block h-[2px] w-0 group-hover:w-full bg-white transition-all duration-[360ms] ease-out rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
    </div>
  )
}

/* ── Desktop "Our Products" dynamic dropdown menu ── */
function ProductsDropdown({ products }: { products: ProductNavItem[] }) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    setDropdownOpen(false)
  }, [pathname])

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onKeyDown)
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    }
  }, [])

  const handleMouseEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    setDropdownOpen(true)
  }

  const handleMouseLeave = () => {
    closeTimerRef.current = setTimeout(() => setDropdownOpen(false), 140)
  }

  const isActive = pathname?.startsWith('/products')

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative"
    >
      <button
        type="button"
        onClick={() => setDropdownOpen((prev) => !prev)}
        aria-expanded={dropdownOpen}
        aria-haspopup="menu"
        className={`group relative text-[15px] font-medium tracking-wide leading-none transition-all duration-300 min-h-[44px] flex items-center gap-1.5 ${
          dropdownOpen || isActive
            ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]'
            : 'text-white/70 hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]'
        }`}
      >
        <span>Our Products</span>
        <ChevronDown
          aria-hidden="true"
          size={14}
          className={`transition-transform duration-300 ${dropdownOpen ? 'rotate-180 text-orange' : 'text-white/50 group-hover:text-white'}`}
        />
        <span
          className={`absolute bottom-0 left-0 block h-[2px] bg-white transition-all duration-[360ms] ease-out rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)] ${
            dropdownOpen || isActive ? 'w-full' : 'w-0 group-hover:w-full'
          }`}
        />
      </button>

      <AnimatePresence>
        {dropdownOpen && (
          <motion.div
            role="menu"
            aria-label="Our Products"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full left-1/2 -translate-x-1/2 pt-3 z-50"
          >
            <div className="w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl bg-[#0d0d0d]/95 backdrop-blur-xl border border-white/[0.08] p-2">
              {products.length > 0 ? (
                <>
                  <div className="max-h-[360px] overflow-y-auto divide-y divide-white/[0.05]">
                    {products.map((product) => (
                      <Link
                        key={product._id}
                        href={`/products/${product.slug.current}`}
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="group flex items-start justify-between gap-4 px-4 py-3.5 rounded-xl hover:bg-white/[0.04] transition-colors duration-200"
                      >
                        <div className="min-w-0 flex-1">
                          {product.badge && (
                            <span className="block text-[10px] uppercase tracking-[0.16em] text-orange/90 font-medium mb-1.5 pl-3.5">
                              {product.badge}
                            </span>
                          )}
                          <div className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-white/20 group-hover:bg-orange transition-colors duration-200 shrink-0 mt-[7px]" />
                            <span className="text-[15px] font-medium leading-snug text-white/90 group-hover:text-white break-words transition-colors duration-200">
                              {product.title}
                            </span>
                          </div>
                          {(product.tagline || product.shortDescription) && (
                            <p className="text-[12.5px] leading-relaxed text-white/40 font-light line-clamp-2 mt-1 pl-3.5">
                              {product.tagline || product.shortDescription}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight
                          aria-hidden="true"
                          size={14}
                          className="text-white/25 group-hover:text-orange group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0 mt-1"
                        />
                      </Link>
                    ))}
                  </div>
                  {products.length > 1 && (
                    <div className="border-t border-white/[0.06] mt-1 pt-1">
                      <Link
                        href="/products"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="group flex items-center justify-between px-4 py-2.5 rounded-xl text-[12px] uppercase tracking-[0.16em] text-white/45 hover:text-white hover:bg-white/[0.03] transition-colors duration-200"
                      >
                        <span>View All Products</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          size={12}
                          className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
                        />
                      </Link>
                    </div>
                  )}
                </>
              ) : (
                <div className="px-4 py-3.5 text-center">
                  <p className="text-[12.5px] text-white/35 font-light">
                    Coming soon
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ── "Start a project" CTA with dual-arrow ── */
function StartProjectBtn({ onClick }: { onClick?: () => void }) {
  return (
    <div className="hidden sm:block">
      <MagneticButton
        href="/get-a-quote"
        prefetch={true}
        onClick={onClick}
        className="group relative flex items-center gap-2.5 px-5 py-2.5 overflow-hidden rounded-full border border-white/10 bg-white/[0.02] transition-all duration-500 hover:border-white/30 hover:bg-white/[0.06] hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]"
      >
        {/* Sliding shine effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
        
        <span className="relative z-10 text-[14px] tracking-wide font-semibold text-white/80 group-hover:text-white transition-colors duration-300">
          Start a project
        </span>
        
        <span className="relative z-10 overflow-hidden inline-flex w-3.5 h-3.5 items-center justify-center text-white/70 group-hover:text-white transition-colors duration-300">
          <ArrowUpRight
            aria-hidden size={12}
            className="absolute transition-transform duration-300 ease-out group-hover:translate-x-3 group-hover:-translate-y-3"
          />
          <ArrowUpRight
            aria-hidden size={12}
            className="absolute -translate-x-3 translate-y-3 transition-transform duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0"
          />
        </span>
      </MagneticButton>
    </div>
  )
}

export default function Navbar({ logoUrl, products = [] }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', check, { passive: true })
    check()
    return () => window.removeEventListener('scroll', check)
  }, [])

  useEffect(() => {
    if (!open) {
      setMobileProductsOpen(false)
      return
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const menuEntries: Array<
    | { type: 'link'; label: string; href: string }
    | { type: 'products'; label: string }
  > = [
    { type: 'products', label: 'Our Products' },
    { type: 'link', label: 'Services', href: '/services' },
    { type: 'link', label: 'About', href: '/about-us' },
    { type: 'link', label: 'Team', href: '/meet-our-team' },
    { type: 'link', label: 'Academy', href: '/techmire-academy' },
    { type: 'link', label: 'Blog', href: '/blogs' },
    { type: 'link', label: 'Contact', href: '/contact-us' },
  ]

  return (
    <>
      {/* ──────────────── Fixed header ──────────────── */}
      <header
        className={`fixed top-0 inset-x-0 z-50 h-[80px] px-8 lg:px-16 flex items-center justify-between transition-all duration-400 ${
          scrolled
            ? 'bg-[#080808]/90 backdrop-blur-md border-b border-white/[0.07]'
            : 'bg-transparent'
        }`}
      >
        {/* Left — logo */}
        <Link
          href="/"
          onClick={() => setOpen(false)}
          aria-label="TechmireSolutions home"
          className="shrink-0"
        >
          <LogoMark size={50} src={logoUrl} />
        </Link>

        {/* Center — nav links */}
        <nav
          className="hidden lg:flex items-center gap-8 xl:gap-9 absolute left-1/2 -translate-x-1/2"
          aria-label="Primary"
        >
          <NavLink href="/about-us">Our Company</NavLink>
          <NavLink href="/services">Our Expertise</NavLink>
          <ProductsDropdown products={products} />
          <NavLink href="/blogs">Blogs</NavLink>
          <NavLink href="/meet-our-team">Our Team</NavLink>
        </nav>

        {/* Right — CTA + hamburger */}
        <div className="flex items-center gap-8">
          <StartProjectBtn />

          {/* Hamburger */}
          <button
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="main-menu"
            className="flex flex-col gap-[6px] items-end justify-center min-h-[44px] min-w-[44px] group"
          >
            <span className="block h-[2px] w-[28px] rounded-full bg-white/70 transition-all duration-300 group-hover:w-[32px] group-hover:bg-white group-hover:shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
            <span className="block h-[2px] w-[20px] rounded-full bg-white/70 transition-all duration-300 group-hover:w-[32px] group-hover:bg-white group-hover:shadow-[0_0_8px_rgba(255,255,255,0.4)]" />
          </button>
        </div>
      </header>

      {/* ──────────────── Full-screen menu ──────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            id="main-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed inset-0 z-[60] flex flex-col"
            style={{ background: '#0a0a0a' }}
          >
            {/* Subtle grid */}
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)
                `,
                backgroundSize: '80px 80px',
              }}
            />

            {/* Top bar */}
            <div className="relative z-10 h-[80px] px-8 lg:px-16 flex items-center justify-between border-b border-white/[0.06] flex-shrink-0">
              <Link href="/" onClick={() => setOpen(false)} aria-label="TechmireSolutions home">
                <LogoMark size={50} src={logoUrl} />
              </Link>
              <div className="flex items-center gap-8">
                <StartProjectBtn onClick={() => setOpen(false)} />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation"
                  className="flex items-center justify-center min-h-[44px] min-w-[44px] text-white/30 hover:text-white/70 transition-colors duration-200"
                >
                  <X aria-hidden size={20} strokeWidth={1.2} />
                </button>
              </div>
            </div>

            {/* Nav items — staggered */}
            <nav
              className="relative z-10 flex-1 overflow-y-auto py-8 px-6 flex flex-col items-center justify-center gap-1"
              aria-label="Menu"
            >
              {menuEntries.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full max-w-2xl text-center"
                >
                  {item.type === 'products' ? (
                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => setMobileProductsOpen((prev) => !prev)}
                        aria-expanded={mobileProductsOpen}
                        className="group inline-flex items-center justify-center gap-3 text-white/60 hover:text-white transition-colors duration-200 min-h-[44px]"
                        style={{
                          fontSize: 'clamp(34px, 5.5vw, 76px)',
                          fontWeight: 200,
                          lineHeight: 1.08,
                          letterSpacing: '-0.025em',
                        }}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`w-6 h-6 sm:w-8 sm:h-8 transition-transform duration-300 ${
                            mobileProductsOpen ? 'rotate-180 text-orange' : 'text-white/30 group-hover:text-white/70'
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {mobileProductsOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden w-full"
                          >
                            {products.length > 0 ? (
                              <div className="py-3 flex flex-col items-center gap-2">
                                {products.map((product) => (
                                  <Link
                                    key={product._id}
                                    href={`/products/${product.slug.current}`}
                                    onClick={() => setOpen(false)}
                                    className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-[16px] sm:text-[20px] font-light text-white/55 hover:text-orange transition-colors duration-200 min-h-[44px]"
                                  >
                                    <span>{product.title}</span>
                                    <ArrowUpRight
                                      aria-hidden="true"
                                      size={15}
                                      className="opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                                    />
                                  </Link>
                                ))}
                              </div>
                            ) : (
                              <p className="py-3 text-[14px] text-white/30 font-light">
                                Coming soon
                              </p>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group block text-center text-white/60 hover:text-white transition-colors duration-200"
                      style={{
                        fontSize: 'clamp(34px, 5.5vw, 76px)',
                        fontWeight: 200,
                        lineHeight: 1.08,
                        letterSpacing: '-0.025em',
                      }}
                    >
                      {item.label}
                    </Link>
                  )}
                </motion.div>
              ))}
            </nav>

            {/* Bottom bar */}
            <div className="relative z-10 h-[64px] px-8 lg:px-16 flex items-center justify-between border-t border-white/[0.06] flex-shrink-0">
              <p className="text-[11px] text-white/20 font-light">&copy; 2026 TechmireSolutions</p>

              <div className="flex items-center gap-6">
                {SOCIAL.map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25 + i * 0.04 }}
                    className="group relative flex items-center gap-1 cursor-pointer"
                  >
                    <span className="text-[11.5px] text-white/28 group-hover:text-white/65 transition-colors duration-200 font-light">
                      {s.label}
                    </span>
                    <span className="relative overflow-hidden inline-flex w-3 h-3 items-center justify-center">
                      <ArrowUpRight aria-hidden size={9} className="absolute text-white/28 group-hover:text-white/60 transition-all duration-300 group-hover:translate-x-2 group-hover:-translate-y-2" />
                      <ArrowUpRight aria-hidden size={9} className="absolute text-white/28 group-hover:text-white/60 -translate-x-2 translate-y-2 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0" />
                    </span>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="absolute inset-0" aria-label={s.label} />
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
