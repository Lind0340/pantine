'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/home',          label: 'Home',         number: '01' },
  { href: '/wardrobe',      label: 'Wardrobe',      number: '02' },
  { href: '/outfits',       label: 'Outfits',       number: '03' },
  { href: '/travel',        label: 'Travel',        number: '04' },
  { href: '/style-profile', label: 'Style Profile', number: '05' },
]

/* Tiffany blue hex for inline styles */
const TIFFANY = '#81D8D0'
const TIFFANY_DARK = '#2A7D78'

export function SideNav() {
  const pathname = usePathname()

  return (
    <nav
      className="hidden md:flex flex-col w-64 lg:w-72 min-h-screen shrink-0 relative overflow-hidden"
      style={{ backgroundColor: 'var(--color-nav-bg)' }}
    >
      {/* Atmospheric Paris image — very subtle */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=60')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
          opacity: 0.1,
        }}
      />

      {/* Deep overlay — teal-tinted */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(8,28,27,0.92)' }}
      />

      {/* Subtle Tiffany blue tint layer */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(160deg, rgba(129,216,208,0.04) 0%, transparent 60%)',
        }}
      />

      {/* Right edge — Tiffany rule */}
      <div
        className="absolute top-0 right-0 bottom-0 w-px"
        style={{
          background: `linear-gradient(to bottom, transparent, ${TIFFANY}33 20%, ${TIFFANY}33 80%, transparent)`,
        }}
      />

      {/* Grain */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 flex flex-col h-full px-10 py-12">

        {/* Wordmark */}
        <div className="mb-16">
          <Link href="/home">
            <h1
              className="font-display font-light leading-none tracking-[0.05em]"
              style={{ fontSize: '30px', color: 'var(--color-ivory)' }}
            >
              Patin<em>é</em>
            </h1>
          </Link>
          {/* Tiffany rule under wordmark */}
          <div
            className="mt-4"
            style={{ width: '40px', height: '1px', backgroundColor: TIFFANY, opacity: 0.6 }}
          />
        </div>

        {/* Nav items */}
        <div className="flex-1 space-y-px">
          {navItems.map(({ href, label, number }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center justify-between py-4 group',
                  'border-b transition-all duration-300',
                )}
                style={{
                  borderBottomColor: active ? `${TIFFANY}30` : 'rgba(255,255,255,0.04)',
                }}
              >
                <div className="flex items-center gap-4">
                  {/* Step number — Tiffany when active */}
                  <span
                    className="font-display text-[11px] tracking-[0.15em] transition-colors duration-300"
                    style={{ color: active ? TIFFANY : 'rgba(250,247,242,0.35)' }}
                  >
                    {number}
                  </span>
                  {/* Label */}
                  <span
                    className="text-[11px] tracking-[0.22em] uppercase font-body font-medium transition-colors duration-300"
                    style={{ color: active ? 'var(--color-ivory)' : 'rgba(250,247,242,0.5)' }}
                  >
                    {label}
                  </span>
                </div>

                {/* Active indicator — Tiffany dot */}
                {active && (
                  <motion.div
                    layoutId="nav-active-dot"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: TIFFANY,
                    }}
                  />
                )}
              </Link>
            )
          })}
        </div>

        {/* Bottom */}
        <div
          className="mt-12 pt-8 space-y-5"
          style={{ borderTop: '1px solid rgba(129,216,208,0.1)' }}
        >
          <Link
            href="/settings"
            className="block font-body font-medium uppercase transition-colors duration-300"
            style={{ fontSize: '9px', letterSpacing: '0.3em', color: 'rgba(250,247,242,0.4)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(250,247,242,0.75)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(250,247,242,0.4)')}
          >
            Settings
          </Link>
          <p
            className="font-display italic leading-relaxed"
            style={{ fontSize: '13px', color: 'rgba(250,247,242,0.25)', lineHeight: 1.5 }}
          >
            Style that deepens<br />with time.
          </p>
        </div>
      </div>
    </nav>
  )
}

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(8,28,27,0.96)',
        borderTop: `1px solid ${TIFFANY}22`,
      }}
    >
      <div className="flex items-center justify-around px-2 safe-area-pb">
        {navItems.map(({ href, label, number }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-1.5 py-3 px-3 min-w-[44px] min-h-[56px] justify-center"
            >
              <span
                className="font-display text-[10px] transition-colors duration-300"
                style={{ color: active ? TIFFANY : 'rgba(250,247,242,0.35)' }}
              >
                {number}
              </span>
              <span
                className="text-[8px] tracking-[0.2em] uppercase font-body font-medium transition-colors duration-300"
                style={{ color: active ? 'var(--color-ivory)' : 'rgba(250,247,242,0.45)' }}
              >
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
