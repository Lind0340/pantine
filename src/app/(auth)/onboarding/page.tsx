'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/store'
import { Step1Introduction } from '@/components/onboarding/Step1Introduction'
import { Step2PhysicalPresence } from '@/components/onboarding/Step2PhysicalPresence'
import { Step3Coloring } from '@/components/onboarding/Step3Coloring'
import { Step4StyleSoul } from '@/components/onboarding/Step4StyleSoul'
import { Step5Measurements } from '@/components/onboarding/Step5Measurements'
import { Step6Manifesto } from '@/components/onboarding/Step6Manifesto'
import type { Profile } from '@/types'

const TOTAL_STEPS = 6
const STEP_LABELS = ['Introduction', 'Presence', 'Coloring', 'Soul', 'Fit', 'Manifesto']

/* Each step gets a distinct atmospheric image */
const STEP_IMAGES = [
  'https://images.unsplash.com/photo-1522093007474-d86e9bf7ba6f?w=900&q=80', // Parisian café
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=900&q=80',    // Fashion atelier
  'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=900&q=80', // Venice canal
  'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=900&q=80', // Rome evening
  'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=900&q=80', // Paris Seine
  'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80', // Eiffel Tower
]

const STEP_CAPTIONS = [
  { city: 'Paris', detail: 'Café de Flore' },
  { city: 'Milan', detail: 'Fashion District' },
  { city: 'Venice', detail: 'Sestiere di San Marco' },
  { city: 'Rome', detail: 'Campo de\' Fiori' },
  { city: 'Paris', detail: 'Rive Gauche' },
  { city: 'Paris', detail: 'Tour Eiffel' },
]

export default function OnboardingPage() {
  const router = useRouter()
  const { onboardingStep, setOnboardingStep, onboardingData, setOnboardingData } = useAppStore()
  const [direction, setDirection] = useState(1)

  const goNext = (data?: Partial<Profile>) => {
    if (data) setOnboardingData(data)
    setDirection(1)
    if (onboardingStep < TOTAL_STEPS - 1) setOnboardingStep(onboardingStep + 1)
    else router.push('/wardrobe/add')
  }

  const goPrev = () => {
    setDirection(-1)
    if (onboardingStep > 0) setOnboardingStep(onboardingStep - 1)
  }

  const steps = [
    <Step1Introduction key={0} data={onboardingData} onNext={goNext} />,
    <Step2PhysicalPresence key={1} data={onboardingData} onNext={goNext} onBack={goPrev} />,
    <Step3Coloring key={2} data={onboardingData} onNext={goNext} onBack={goPrev} />,
    <Step4StyleSoul key={3} data={onboardingData} onNext={goNext} onBack={goPrev} />,
    <Step5Measurements key={4} data={onboardingData} onNext={goNext} onBack={goPrev} />,
    <Step6Manifesto key={5} data={onboardingData} onNext={goNext} onBack={goPrev} />,
  ]

  const caption = STEP_CAPTIONS[onboardingStep]

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-ivory">

      {/* ══════════════════════════════════════════════
          LEFT PANEL — atmospheric image (desktop only)
      ══════════════════════════════════════════════ */}
      <div className="hidden md:flex flex-col w-80 lg:w-96 shrink-0 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={onboardingStep}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1.06 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 1, ease: 'easeInOut' }, scale: { duration: 8, ease: 'linear' } }}
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${STEP_IMAGES[onboardingStep]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        </AnimatePresence>

        {/* Multi-layer overlay */}
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(8,28,27,0.55)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(4,16,15,0.25) 0%, transparent 100%)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(4,16,15,0.75) 0%, transparent 40%)' }} />

        {/* Top Tiffany rule */}
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(to right, rgba(129,216,208,0.6), transparent)' }} />

        {/* Right edge fade to content */}
        <div className="absolute inset-y-0 right-0 w-16" style={{ background: 'linear-gradient(to right, transparent, var(--color-ivory))' }} />

        {/* Step progress — vertical pills */}
        <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-2">
          {STEP_LABELS.map((_, i) => (
            <div
              key={i}
              className="transition-all duration-500"
              style={{
                height: i === onboardingStep ? '28px' : '8px',
                width: '2px',
                backgroundColor: i === onboardingStep ? '#81D8D0' : i < onboardingStep ? 'rgba(250,247,242,0.45)' : 'rgba(250,247,242,0.18)',
              }}
            />
          ))}
        </div>

        {/* Wordmark */}
        <div className="relative z-10 px-10 pt-10">
          <p className="font-display font-light text-ivory" style={{ fontSize: '22px', letterSpacing: '0.05em' }}>
            Patin<em>é</em>
          </p>
        </div>

        {/* Location caption */}
        <div className="relative z-10 mt-auto px-10 pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={onboardingStep}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.5 }}
            >
                <div className="flex items-center gap-3 mb-2">
                <div style={{ width: '16px', height: '1px', backgroundColor: 'rgba(129,216,208,0.7)' }} />
                <p className="font-body font-medium uppercase" style={{ fontSize: '8px', letterSpacing: '0.3em', color: 'rgba(250,247,242,0.5)' }}>
                  {caption.detail}
                </p>
              </div>
              <p className="font-display italic" style={{ fontSize: '16px', color: 'rgba(250,247,242,0.8)' }}>
                {caption.city}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          RIGHT PANEL — form content
      ══════════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col min-h-screen">

        {/* Header bar */}
        <div className="flex items-center justify-between px-8 md:px-12 pt-8 pb-0 shrink-0">
          {/* Mobile wordmark only */}
          <span className="md:hidden font-display text-[20px] font-light text-ink tracking-[0.05em]">
            Patin<em>é</em>
          </span>
          <div className="hidden md:block" /> {/* spacer */}

          {/* Progress steps */}
          <div className="flex items-center gap-5">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="hidden md:flex flex-col items-center gap-1.5">
                <div
                  className="transition-all duration-500"
                  style={{
                    height: '1px',
                    width: '28px',
                    backgroundColor: i <= onboardingStep ? 'var(--color-ink)' : 'var(--color-linen)',
                  }}
                />
                <span
                  className="font-body font-medium uppercase"
                  style={{
                    fontSize: '8px',
                    letterSpacing: '0.25em',
                    color: i === onboardingStep
                      ? 'var(--color-tiffany-dark)'
                      : i < onboardingStep
                        ? 'var(--color-graphite)'
                        : 'var(--color-stone)',
                    transition: 'color 0.3s',
                  }}
                >
                  {label}
                </span>
              </div>
            ))}
            {/* Mobile step counter */}
            <p className="md:hidden font-body font-medium uppercase" style={{ fontSize: '9px', letterSpacing: '0.25em', color: 'var(--color-silver)' }}>
              {String(onboardingStep + 1).padStart(2, '0')} / {String(TOTAL_STEPS).padStart(2, '0')}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mx-8 md:mx-12 mt-5">
          <div className="relative overflow-hidden" style={{ height: '1px', backgroundColor: 'var(--color-linen)' }}>
            <motion.div
              className="absolute left-0 top-0 h-full"
              style={{ backgroundColor: 'var(--color-tiffany-deep)' }}
              animate={{ width: `${((onboardingStep + 1) / TOTAL_STEPS) * 100}%` }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>

        {/* Step content */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={onboardingStep}
              custom={direction}
              variants={{
                enter:  (dir: number) => ({ opacity: 0, x: dir > 0 ? 24 : -24 }),
                center: { opacity: 1, x: 0 },
                exit:   (dir: number) => ({ opacity: 0, x: dir > 0 ? -24 : 24 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {steps[onboardingStep]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
