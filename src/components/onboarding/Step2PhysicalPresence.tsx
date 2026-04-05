'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { PatineButton } from '@/components/ui/PatineButton'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'

interface StepProps {
  data: Partial<Profile>
  onNext: (data?: Partial<Profile>) => void
  onBack?: () => void
}

const genderOptions = [
  { value: 'man',              label: 'Man' },
  { value: 'woman',            label: 'Woman' },
  { value: 'non-binary',       label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
]

const bodyShapes = [
  { value: 'rectangle',         label: 'Rectangle',          desc: 'Balanced proportions throughout' },
  { value: 'hourglass',         label: 'Hourglass',          desc: 'Defined waist, balanced bust and hips' },
  { value: 'pear',              label: 'Pear',                desc: 'Hips wider than shoulders' },
  { value: 'apple',             label: 'Apple',               desc: 'Fuller midsection, slender legs' },
  { value: 'inverted_triangle', label: 'Inverted Triangle',  desc: 'Broader shoulders, narrower hips' },
]

export function Step2PhysicalPresence({ data, onNext, onBack }: StepProps) {
  const [gender, setGender] = useState(data.gender || '')
  const [bodyShape, setBodyShape] = useState(data.body_shape || '')
  const [heightCm, setHeightCm] = useState(data.height_cm?.toString() || '')
  const [showMeasurements, setShowMeasurements] = useState(false)
  const [topSize, setTopSize] = useState(data.top_size || '')
  const [bottomSize, setBottomSize] = useState(data.bottom_size || '')
  const [shoeSize, setShoeSize] = useState(data.shoe_size || '')

  return (
    <div className="max-w-2xl mx-auto px-8 md:px-16 py-16 md:py-20 space-y-14">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <p className="text-label-sm text-tiffany-dark tracking-[0.35em]">Step 02 — Your Presence</p>
        <h2 className="font-display font-light text-ink leading-[1.05]" style={{ fontSize: 'clamp(28px, 4.5vw, 48px)' }}>
          Your wardrobe is built<br /><em>for you — exactly as you are.</em>
        </h2>
        <p className="text-body-md text-stone max-w-sm">
          Every body carries clothes differently — and beautifully. The more you share, the better we can dress you.
        </p>
      </motion.div>

      {/* Gender */}
      <div className="space-y-4">
        <label className="luxury-input-label">How do you typically dress?</label>
        <div className="flex flex-wrap gap-2">
          {genderOptions.map(o => (
            <button key={o.value} onClick={() => setGender(o.value)}
              className={cn('luxury-chip', gender === o.value && 'active')}>
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {/* Height */}
      <div>
        <label className="luxury-input-label">Height (cm)</label>
        <input type="number" value={heightCm} onChange={e => setHeightCm(e.target.value)} placeholder="e.g. 170" className="luxury-input max-w-xs" />
      </div>

      {/* Body shape */}
      <div className="space-y-4">
        <label className="luxury-input-label">Body proportions</label>
        <div className="grid gap-2">
          {bodyShapes.map(s => (
            <button key={s.value} onClick={() => setBodyShape(s.value)}
              className={cn(
                'flex items-center justify-between px-6 py-4 border text-left transition-all duration-200',
                bodyShape === s.value
                  ? 'border-ink bg-ink text-ivory'
                  : 'border-linen bg-warm-white hover:border-smoke'
              )}>
              <span className="text-[12px] tracking-[0.15em] uppercase font-body">{s.label}</span>
              <span className={cn('text-[11px] font-body font-light', bodyShape === s.value ? 'text-ivory/60' : 'text-silver')}>{s.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Optional measurements */}
      <div>
        <button onClick={() => setShowMeasurements(!showMeasurements)}
          className="flex items-center gap-3 text-label-sm text-stone hover:text-tiffany-dark transition-colors tracking-[0.25em]">
          <span className="text-tiffany-deep">{showMeasurements ? '−' : '+'}</span>
          Sizing & measurements (optional)
        </button>
        {showMeasurements && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-8 grid sm:grid-cols-3 gap-6">
            {[
              { label: 'Top size', value: topSize, onChange: setTopSize, placeholder: 'S, M, L, XL...' },
              { label: 'Bottom size', value: bottomSize, onChange: setBottomSize, placeholder: '30, 32, 34...' },
              { label: 'Shoe size', value: shoeSize, onChange: setShoeSize, placeholder: '8, 9, 10...' },
            ].map(f => (
              <div key={f.label}>
                <label className="luxury-input-label">{f.label}</label>
                <input type="text" value={f.value} onChange={e => f.onChange(e.target.value)} placeholder={f.placeholder} className="luxury-input" />
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-4 items-center">
        <PatineButton onClick={() => onNext({ gender: gender as Profile['gender'], body_shape: bodyShape as Profile['body_shape'], height_cm: heightCm ? parseInt(heightCm) : undefined, top_size: topSize, bottom_size: bottomSize, shoe_size: shoeSize })} size="lg">
          Continue — Step 03
        </PatineButton>
        {onBack && (
          <button onClick={onBack} className="text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em]">
            ← Back
          </button>
        )}
      </div>
    </div>
  )
}
