'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'

/* Tiffany brand palette for inline styles */
const T  = '#81D8D0'   // Tiffany Blue
const T2 = '#4AADA6'   // Tiffany deep
const BG = '#081C1B'   // Deep teal-black background

const SLIDES = [
  {
    url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1920&q=85',
    location: 'Paris',
    detail: 'Tour Eiffel',
  },
  {
    url: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=1920&q=85',
    location: 'Venice',
    detail: 'Grand Canal',
  },
  {
    url: 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=1920&q=85',
    location: 'Amalfi',
    detail: 'Costiera Amalfitana',
  },
  {
    url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1920&q=85',
    location: 'Paris',
    detail: 'La Seine',
  },
  {
    url: 'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=1920&q=85',
    location: 'Rome',
    detail: 'Via della Conciliazione',
  },
]

const SLIDE_DURATION = 6000

export default function WelcomePage() {
  const router = useRouter()
  const [phase, setPhase] = useState<'loading' | 'reveal' | 'cta' | 'signin'>('loading')
  const [slideIndex, setSlideIndex] = useState(0)
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('reveal'), 200)
    const t2 = setTimeout(() => setPhase('cta'), 2200)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const nextSlide = useCallback(() => {
    setSlideIndex(i => (i + 1) % SLIDES.length)
  }, [])

  useEffect(() => {
    const interval = setInterval(nextSlide, SLIDE_DURATION)
    return () => clearInterval(interval)
  }, [nextSlide])

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setSubmitting(true)
    setError('')
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      if (error) throw error
      setSent(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const current = SLIDES[slideIndex]

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col" style={{ backgroundColor: BG }}>

      {/* ══════════════════════════════════════════════
          BACKGROUND SLIDESHOW
      ══════════════════════════════════════════════ */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence>
          <motion.div
            key={slideIndex}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1.08 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.6, ease: 'easeInOut' },
              scale:   { duration: SLIDE_DURATION / 1000 + 1.6, ease: 'linear' },
            }}
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${current.url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        </AnimatePresence>

        {/* Layer 1: deep teal tint — unifies image to our palette */}
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(8,28,27,0.58)' }} />
        {/* Layer 2: strong bottom vignette */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(4,16,15,0.92) 0%, rgba(4,16,15,0.35) 45%, rgba(4,16,15,0.1) 100%)' }} />
        {/* Layer 3: top fade */}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(4,16,15,0.55) 0%, transparent 28%)' }} />
        {/* Layer 4: Tiffany glow — top right */}
        <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 70% 20%, ${T}0A 0%, transparent 55%)` }} />
      </div>

      {/* ══════════════════════════════════════════════
          GRAIN TEXTURE
      ══════════════════════════════════════════════ */}
      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          opacity: 0.035,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ══════════════════════════════════════════════
          DECORATIVE RULES — Tiffany blue
      ══════════════════════════════════════════════ */}
      <motion.div
        className="absolute top-0 left-0 right-0 z-[2]"
        style={{ height: '1px', background: `linear-gradient(90deg, transparent 0%, ${T}80 25%, ${T}80 75%, transparent 100%)` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: phase !== 'loading' ? 1 : 0 }}
        transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      />
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-[2]"
        style={{ height: '1px', background: `linear-gradient(90deg, transparent 0%, ${T}40 25%, ${T}40 75%, transparent 100%)` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: phase !== 'loading' ? 1 : 0 }}
        transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
      />

      {/* ══════════════════════════════════════════════
          CORNER ORNAMENTS
      ══════════════════════════════════════════════ */}
      <motion.div
        className="absolute top-6 left-6 z-[3] pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase !== 'loading' ? 1 : 0 }}
        transition={{ duration: 1.2, delay: 1 }}
      >
        <CornerBracket />
      </motion.div>
      <motion.div
        className="absolute top-6 right-6 z-[3] pointer-events-none"
        style={{ transform: 'scaleX(-1)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase !== 'loading' ? 1 : 0 }}
        transition={{ duration: 1.2, delay: 1.1 }}
      >
        <CornerBracket />
      </motion.div>
      <motion.div
        className="absolute bottom-6 left-6 z-[3] pointer-events-none"
        style={{ transform: 'scaleY(-1)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase !== 'loading' ? 1 : 0 }}
        transition={{ duration: 1.2, delay: 1.2 }}
      >
        <CornerBracket />
      </motion.div>
      <motion.div
        className="absolute bottom-6 right-6 z-[3] pointer-events-none"
        style={{ transform: 'scale(-1)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase !== 'loading' ? 1 : 0 }}
        transition={{ duration: 1.2, delay: 1.3 }}
      >
        <CornerBracket />
      </motion.div>

      {/* ══════════════════════════════════════════════
          SLIDE DOTS — bottom centre (Tiffany)
      ══════════════════════════════════════════════ */}
      <motion.div
        className="absolute bottom-14 left-1/2 z-[3] flex gap-2.5 items-center"
        style={{ transform: 'translateX(-50%)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'cta' || phase === 'signin' ? 1 : 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setSlideIndex(i)}
            className="transition-all duration-500"
            style={{
              width: i === slideIndex ? '24px' : '6px',
              height: '1px',
              backgroundColor: i === slideIndex ? T : 'rgba(250,247,242,0.3)',
            }}
          />
        ))}
      </motion.div>

      {/* ══════════════════════════════════════════════
          LOCATION LABEL — lower left
      ══════════════════════════════════════════════ */}
      <motion.div
        className="absolute left-8 bottom-10 z-[3]"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'cta' || phase === 'signin' ? 1 : 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slideIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <div style={{ width: '20px', height: '1px', backgroundColor: T, opacity: 0.7 }} />
            <div>
              <p className="font-body font-medium uppercase" style={{ fontSize: '8px', letterSpacing: '0.3em', color: 'rgba(250,247,242,0.45)' }}>
                {current.detail}
              </p>
              <p className="font-display italic" style={{ fontSize: '13px', color: T, marginTop: '2px', lineHeight: 1 }}>
                {current.location}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* ══════════════════════════════════════════════
          MAIN CONTENT
      ══════════════════════════════════════════════ */}
      <div className="relative z-[4] flex-1 flex flex-col items-center justify-center px-8 py-16">

        {/* Wordmark block */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: phase !== 'loading' ? 1 : 0, y: phase !== 'loading' ? 0 : 16 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
          className="text-center"
        >
          {/* Kicker */}
          <p
            className="font-body font-medium uppercase mb-10"
            style={{ fontSize: '8px', letterSpacing: '0.45em', color: 'rgba(250,247,242,0.45)' }}
          >
            Personal Style Intelligence
          </p>

          {/* Wordmark */}
          <h1
            className="font-display font-light leading-none"
            style={{
              fontSize: 'clamp(72px, 15vw, 168px)',
              letterSpacing: '0.05em',
              color: 'var(--color-ivory)',
              textShadow: '0 2px 40px rgba(0,0,0,0.3)',
            }}
          >
            Patin<em>é</em>
          </h1>

          {/* Tiffany rule */}
          <div className="relative mt-6 mb-6 overflow-hidden" style={{ height: '1px' }}>
            <motion.div
              className="absolute left-0 top-0 h-full"
              initial={{ width: 0 }}
              animate={{ width: phase !== 'loading' ? '100%' : 0 }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.9 }}
              style={{ background: `linear-gradient(90deg, transparent, ${T}BB 20%, ${T}BB 80%, transparent)` }}
            />
          </div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: phase !== 'loading' ? 1 : 0 }}
            transition={{ duration: 1.2, delay: 1.4 }}
            className="font-display italic font-light"
            style={{
              fontSize: 'clamp(13px, 2vw, 18px)',
              letterSpacing: '0.18em',
              color: 'rgba(250,247,242,0.6)',
            }}
          >
            Style that deepens with time.
          </motion.p>
        </motion.div>

        {/* ── CTA / Sign-in ─────────────────────── */}
        <AnimatePresence mode="wait">

          {phase === 'cta' && (
            <motion.div
              key="cta"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="mt-16 flex flex-col items-center gap-7"
            >
              <GhostButton onClick={() => router.push('/onboarding')}>
                Begin your story
              </GhostButton>

              <button
                onClick={() => setPhase('signin')}
                className="font-body font-medium uppercase"
                style={{ fontSize: '8px', letterSpacing: '0.32em', color: 'rgba(250,247,242,0.4)', transition: 'color 0.4s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'rgba(250,247,242,0.75)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(250,247,242,0.4)')}
              >
                Already a member&ensp;&mdash;&ensp;Sign in
              </button>
            </motion.div>
          )}

          {phase === 'signin' && (
            <motion.div
              key="signin"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="mt-16 w-full max-w-xs"
            >
              {!sent ? (
                <div className="space-y-10">
                  <div>
                    <p
                      className="font-display italic font-light"
                      style={{ fontSize: '30px', color: 'var(--color-ivory)' }}
                    >
                      Welcome back.
                    </p>
                    <p
                      className="font-body font-medium uppercase mt-2"
                      style={{ fontSize: '8px', letterSpacing: '0.28em', color: 'rgba(250,247,242,0.5)' }}
                    >
                      A magic link will arrive in your inbox
                    </p>
                  </div>

                  <form onSubmit={handleMagicLink} className="space-y-8">
                    <div>
                      <label
                        className="font-body font-medium uppercase block mb-3"
                        style={{ fontSize: '8px', letterSpacing: '0.3em', color: 'rgba(250,247,242,0.55)' }}
                      >
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                        className="w-full bg-transparent border-0 outline-none pb-3 font-body font-light"
                        style={{
                          borderBottom: '1px solid rgba(250,247,242,0.2)',
                          fontSize: '14px',
                          color: 'var(--color-ivory)',
                          transition: 'border-color 0.3s',
                        }}
                        onFocus={e => (e.currentTarget.style.borderBottomColor = T)}
                        onBlur={e => (e.currentTarget.style.borderBottomColor = 'rgba(250,247,242,0.2)')}
                      />
                      {error && (
                        <p className="mt-2 font-body" style={{ fontSize: '11px', color: '#E8A090' }}>{error}</p>
                      )}
                    </div>

                    <GhostButton type="submit" loading={submitting} fullWidth>
                      Send magic link
                    </GhostButton>
                  </form>

                  <button
                    onClick={() => setPhase('cta')}
                    className="font-body font-medium uppercase"
                    style={{ fontSize: '8px', letterSpacing: '0.28em', color: 'rgba(250,247,242,0.38)', transition: 'color 0.4s' }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'rgba(250,247,242,0.7)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(250,247,242,0.38)')}
                  >
                    ← New to Patiné
                  </button>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-6 space-y-5"
                >
                  <div style={{ width: '40px', height: '1px', backgroundColor: T, opacity: 0.7, margin: '0 auto' }} />
                  <p className="font-display italic font-light" style={{ fontSize: '26px', color: 'var(--color-ivory)' }}>
                    Check your inbox.
                  </p>
                  <p
                    className="font-body font-medium uppercase"
                    style={{ fontSize: '8px', letterSpacing: '0.25em', color: 'rgba(250,247,242,0.5)', lineHeight: 2 }}
                  >
                    Link sent to<br />
                    <span style={{ color: T }}>{email}</span>
                  </p>
                  <div style={{ width: '40px', height: '1px', backgroundColor: T, opacity: 0.7, margin: '0 auto' }} />
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ══════════════════════════════════════════════
          FOOTER BAR
      ══════════════════════════════════════════════ */}
      <motion.footer
        className="relative z-[4] px-8 pb-6 flex items-end justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: phase === 'cta' || phase === 'signin' ? 1 : 0 }}
        transition={{ duration: 1, delay: 0.6 }}
      >
        <p
          className="font-body font-medium uppercase"
          style={{ fontSize: '8px', letterSpacing: '0.3em', color: 'rgba(250,247,242,0.3)' }}
        >
          Est. 2026
        </p>

        {/* Centre — Tiffany ornament */}
        <div className="flex items-center gap-3" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', bottom: '24px' }}>
          <div style={{ width: '16px', height: '1px', backgroundColor: T, opacity: 0.45 }} />
          <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
            <rect x="1.5" y="1.5" width="3" height="3" stroke={T} strokeWidth="0.75" transform="rotate(45 3 3)" opacity="0.55" />
          </svg>
          <div style={{ width: '16px', height: '1px', backgroundColor: T, opacity: 0.45 }} />
        </div>

        <p
          className="font-body font-medium uppercase"
          style={{ fontSize: '8px', letterSpacing: '0.3em', color: 'rgba(250,247,242,0.3)' }}
        >
          Paris · Milan · New York
        </p>
      </motion.footer>

    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Ghost Button — the signature CTA style for dark photo backgrounds.
   Transparent, hairline ivory border, wipe fill on hover.
───────────────────────────────────────────────────────────────── */
function GhostButton({
  children, onClick, type = 'button', loading, fullWidth,
}: {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  loading?: boolean
  fullWidth?: boolean
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={loading}
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.22 }}
      className="relative overflow-hidden group disabled:opacity-40 font-body font-medium uppercase"
      style={{
        height: '52px',
        width: fullWidth ? '100%' : 'auto',
        minWidth: fullWidth ? undefined : '220px',
        padding: '0 40px',
        fontSize: '10px',
        letterSpacing: '0.3em',
        color: 'rgba(250,247,242,0.9)',
        background: 'transparent',
        border: '1px solid rgba(250,247,242,0.3)',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = 'rgba(250,247,242,0.7)'
        el.style.color = 'rgba(250,247,242,1)'
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement
        el.style.borderColor = 'rgba(250,247,242,0.3)'
        el.style.color = 'rgba(250,247,242,0.9)'
      }}
    >
      {/* Hover fill */}
      <span
        className="absolute inset-0 -translate-x-full group-hover:translate-x-0"
        style={{
          backgroundColor: 'rgba(250,247,242,0.07)',
          transition: 'transform 0.5s cubic-bezier(0.16,1,0.3,1)',
        }}
      />
      <span className="relative z-10">
        {loading ? <LoadingDots /> : children}
      </span>
    </motion.button>
  )
}

function LoadingDots() {
  return (
    <span className="inline-flex gap-1.5 items-center">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="rounded-full"
          style={{ width: '4px', height: '4px', display: 'inline-block', backgroundColor: 'rgba(250,247,242,0.8)' }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  )
}

function CornerBracket() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M1 11 L1 1 L11 1" stroke={T} strokeWidth="0.75" opacity="0.45" />
    </svg>
  )
}
