'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { PatineButton } from '@/components/ui/PatineButton'
import type { Profile } from '@/types'

interface StepProps {
  data: Partial<Profile>
  onNext: (data?: Partial<Profile>) => void
  onBack?: () => void
}

export function Step5Measurements({ data, onNext, onBack }: StepProps) {
  const [chest, setChest]     = useState(data.chest_bust?.toString() || '')
  const [waist, setWaist]     = useState(data.waist?.toString() || '')
  const [hips, setHips]       = useState(data.hips?.toString() || '')
  const [inseam, setInseam]   = useState(data.inseam?.toString() || '')
  const [shoulder, setShoulder] = useState(data.shoulder_width?.toString() || '')
  const [showWhy, setShowWhy] = useState(false)

  const measurements = [
    { label: 'Chest / Bust', value: chest, onChange: setChest, placeholder: 'e.g. 96' },
    { label: 'Waist', value: waist, onChange: setWaist, placeholder: 'e.g. 76' },
    { label: 'Hips', value: hips, onChange: setHips, placeholder: 'e.g. 98' },
    { label: 'Inseam', value: inseam, onChange: setInseam, placeholder: 'e.g. 81' },
    { label: 'Shoulder width', value: shoulder, onChange: setShoulder, placeholder: 'e.g. 44' },
  ]

  return (
    <div className="max-w-2xl mx-auto px-8 md:px-16 py-16 md:py-20 space-y-14">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <p className="text-label-sm text-tiffany-dark tracking-[0.35em]">Step 05 — Fit & Proportion</p>
        <h2 className="font-display font-light text-ink leading-[1.05]" style={{ fontSize: 'clamp(28px, 4.5vw, 48px)' }}>
          Fit is <em>everything.</em>
        </h2>
        <p className="text-body-md text-stone max-w-sm">
          A $50 shirt that fits perfectly beats a $500 shirt that doesn&apos;t. These numbers are optional but powerful.
        </p>
        <p className="text-[10px] tracking-[0.15em] uppercase text-stone font-body font-medium">
          All measurements in cm · Your data is never shared
        </p>
      </motion.div>

      <div className="grid sm:grid-cols-2 gap-8">
        {measurements.map(m => (
          <div key={m.label}>
            <label className="luxury-input-label">{m.label}</label>
            <input type="number" value={m.value} onChange={e => m.onChange(e.target.value)} placeholder={m.placeholder} className="luxury-input" />
          </div>
        ))}
      </div>

      {/* Why we ask */}
      <div>
        <button onClick={() => setShowWhy(!showWhy)} className="flex items-center gap-3 text-label-sm text-stone hover:text-tiffany-dark transition-colors tracking-[0.25em]">
          <span className="text-tiffany-deep">{showWhy ? '−' : '+'}</span>
          Why we ask for this
        </button>
        {showWhy && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 border-l border-tiffany-dark pl-6">
            <p className="text-body-sm text-stone leading-relaxed">
              Your measurements help us identify which silhouettes will work with your proportions — not against them. When we suggest a blazer, we can note if a cropped length or longer cut will suit you better. When we recommend trousers, we know whether a high-rise or mid-rise will serve you. It&apos;s the difference between good style advice and personal style intelligence.
            </p>
          </motion.div>
        )}
      </div>

      {/* Privacy note */}
      <div className="border border-linen bg-surface-3 p-6">
        <p className="text-label-sm text-silver mb-2 tracking-[0.25em]">Privacy</p>
        <p className="text-body-sm text-stone italic font-display">
          &ldquo;Patiné never shares your measurements. They live only in your secure, encrypted profile.&rdquo;
        </p>
      </div>

      <div className="flex gap-4 items-center">
        <PatineButton onClick={() => onNext({
          chest_bust: chest ? parseFloat(chest) : undefined,
          waist: waist ? parseFloat(waist) : undefined,
          hips: hips ? parseFloat(hips) : undefined,
          inseam: inseam ? parseFloat(inseam) : undefined,
          shoulder_width: shoulder ? parseFloat(shoulder) : undefined,
        })} size="lg">
          Continue — Step 06
        </PatineButton>
        {onBack && <button onClick={onBack} className="text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em]">← Back</button>}
      </div>
    </div>
  )
}
