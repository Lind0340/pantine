'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PatineButton } from '@/components/ui/PatineButton'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'

interface StepProps {
  data: Partial<Profile>
  onNext: (data?: Partial<Profile>) => void
  onBack?: () => void
}

const vibeOptions = [
  'Classic Elegance', 'Quiet Luxury', 'Casual Cool', 'Smart Casual',
  'Effortless Chic', 'Polished Professional', 'Relaxed Refined',
  'Creative Edge', 'Understated', 'Boldly Simple',
]

const occasionOptions = [
  'Daily Life', 'Professional', 'Special Events', 'Travel', 'Active', 'Formal', 'Weekend'
]

const budgetOptions = [
  { value: 'accessible',  label: 'Accessible',        desc: 'Quality at every price point' },
  { value: 'mid',         label: 'Investment Pieces',  desc: 'Pieces that last a lifetime' },
  { value: 'luxury',      label: 'Luxury',             desc: 'The finest craftsmanship' },
  { value: 'mixed',       label: 'Mixed',              desc: 'Strategic splurges and savvy finds' },
]

const avoidOptions = ['Overly casual', 'Too trendy', 'Revealing', 'Matchy-matchy', 'Loud logos', 'Synthetic fabrics', 'Bold prints', 'Athletic wear']

export function Step4StyleSoul({ data, onNext, onBack }: StepProps) {
  const [vibes, setVibes]     = useState<string[]>(data.style_vibes || [])
  const [occasions, setOcc]   = useState<string[]>(data.occasions || [])
  const [budget, setBudget]   = useState(data.budget_tier || '')
  const [avoid, setAvoid]     = useState<string[]>(data.style_avoid || [])
  const [aspiration, setAsp]  = useState('')
  const [archetype, setArc]   = useState('')
  const [loading, setLoading] = useState(false)
  const [showArc, setShowArc] = useState(false)

  const toggle = (arr: string[], set: (v: string[]) => void, val: string) => {
    set(arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val])
  }

  const generateArchetype = async () => {
    if (vibes.length === 0) return
    setLoading(true)
    try {
      const res = await fetch('/api/style-profile/archetype', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vibes, occasions, budget, aspiration }),
      })
      const json = await res.json()
      setArc(json.archetype || '')
      setShowArc(true)
    } catch { setShowArc(true) }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto px-8 md:px-16 py-16 md:py-20 space-y-14">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <p className="text-label-sm text-tiffany-dark tracking-[0.35em]">Step 04 — Your Style Soul</p>
        <h2 className="font-display font-light text-ink leading-[1.05]" style={{ fontSize: 'clamp(28px, 4.5vw, 48px)' }}>
          Style is what you tell<br /><em>the world without speaking.</em>
        </h2>
      </motion.div>

      {/* Vibes */}
      <div className="space-y-4">
        <label className="luxury-input-label">Your style vibes (select all that resonate)</label>
        <div className="flex flex-wrap gap-2">
          {vibeOptions.map(v => (
            <button key={v} onClick={() => toggle(vibes, setVibes, v)}
              className={cn('luxury-chip', vibes.includes(v) && 'active')}>
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Aspiration */}
      <div>
        <label className="luxury-input-label">Is there a version of yourself you&apos;ve always wanted to dress like?</label>
        <textarea value={aspiration} onChange={e => setAsp(e.target.value)} placeholder="Describe them, or name someone whose style you admire..." rows={2} className="luxury-textarea w-full" />
      </div>

      {/* Occasions */}
      <div className="space-y-4">
        <label className="luxury-input-label">Your main occasions</label>
        <div className="flex flex-wrap gap-2">
          {occasionOptions.map(o => (
            <button key={o} onClick={() => toggle(occasions, setOcc, o)}
              className={cn('luxury-chip', occasions.includes(o) && 'active')}>
              {o}
            </button>
          ))}
        </div>
      </div>

      {/* Budget */}
      <div className="space-y-4">
        <label className="luxury-input-label">Your investment philosophy</label>
        <div className="grid sm:grid-cols-2 gap-2">
          {budgetOptions.map(b => (
            <button key={b.value} onClick={() => setBudget(b.value)}
              className={cn(
                'px-5 py-4 border text-left transition-all duration-200',
                budget === b.value ? 'border-ink bg-ink text-ivory' : 'border-linen hover:border-smoke bg-warm-white'
              )}>
              <p className={cn('text-[11px] tracking-[0.15em] uppercase font-body', budget === b.value ? 'text-ivory' : 'text-ink')}>{b.label}</p>
              <p className={cn('text-[10px] font-body font-light mt-0.5', budget === b.value ? 'text-ivory/60' : 'text-silver')}>{b.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Avoid */}
      <div className="space-y-4">
        <label className="luxury-input-label">What you never want to wear</label>
        <div className="flex flex-wrap gap-2">
          {avoidOptions.map(a => (
            <button key={a} onClick={() => toggle(avoid, setAvoid, a)}
              className={cn('luxury-chip', avoid.includes(a) && 'active-gold')}>
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Generate archetype */}
      {vibes.length > 0 && !showArc && (
        <PatineButton onClick={generateArchetype} loading={loading} variant="gold" size="lg">
          Reveal my style archetype
        </PatineButton>
      )}

      <AnimatePresence>
        {showArc && archetype && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-l-2 border-tiffany-dark pl-8 py-4">
            <p className="text-label-sm text-tiffany-dark mb-4 tracking-[0.3em]">Your style archetype</p>
            <p className="font-display italic font-light text-ink text-[20px] leading-relaxed">{archetype}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-4 items-center">
        <PatineButton onClick={() => onNext({ style_vibes: vibes, occasions, budget_tier: budget as Profile['budget_tier'], style_avoid: avoid })} size="lg">
          Continue — Step 05
        </PatineButton>
        {onBack && <button onClick={onBack} className="text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em]">← Back</button>}
      </div>
    </div>
  )
}
