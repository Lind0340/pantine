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

const skinTones = [
  { value: 'porcelain', label: 'Porcelain', hex: '#F5E6DA' },
  { value: 'ivory',     label: 'Ivory',     hex: '#EDD5BB' },
  { value: 'sand',      label: 'Sand',      hex: '#D4A574' },
  { value: 'caramel',   label: 'Caramel',   hex: '#C08456' },
  { value: 'chestnut',  label: 'Chestnut',  hex: '#8B5A3C' },
  { value: 'mahogany',  label: 'Mahogany',  hex: '#6B3A28' },
  { value: 'ebony',     label: 'Ebony',     hex: '#3D2010' },
  { value: 'onyx',      label: 'Onyx',      hex: '#1A0E08' },
]

const undertones = [
  { value: 'cool',    label: 'Cool',    desc: 'Pink or bluish hues in your skin',  bg: '#E8D0D8' },
  { value: 'warm',    label: 'Warm',    desc: 'Golden or yellow hues',             bg: '#F0E0B0' },
  { value: 'neutral', label: 'Neutral', desc: 'A balance of both',                 bg: '#E0D4C4' },
]

const hairColors = ['Platinum', 'Ash Blonde', 'Golden Blonde', 'Light Brown', 'Chestnut', 'Auburn', 'Brunette', 'Dark Brown', 'Jet Black', 'Silver', 'Red', 'Copper']
const eyeColors  = ['Blue', 'Gray', 'Green', 'Hazel', 'Light Brown', 'Brown', 'Dark Brown', 'Amber', 'Black']

export function Step3Coloring({ data, onNext, onBack }: StepProps) {
  const [skinTone, setSkinTone]     = useState(data.skin_tone || '')
  const [undertone, setUndertone]   = useState(data.undertone || '')
  const [hairColor, setHairColor]   = useState(data.hair_color || '')
  const [eyeColor, setEyeColor]     = useState(data.eye_color || '')
  const [palette, setPalette]       = useState<string[]>(data.power_palette || [])
  const [generating, setGenerating] = useState(false)
  const [showPalette, setShowPalette] = useState(false)

  const generatePalette = async () => {
    if (!skinTone || !undertone) return
    setGenerating(true)
    try {
      const res = await fetch('/api/style-profile/color-palette', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skin_tone: skinTone, undertone, hair_color: hairColor, eye_color: eyeColor }),
      })
      const json = await res.json()
      setPalette(json.power_palette || [])
      setShowPalette(true)
    } catch { setShowPalette(true) }
    finally { setGenerating(false) }
  }

  return (
    <div className="max-w-2xl mx-auto px-8 md:px-16 py-16 md:py-20 space-y-14">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <p className="text-label-sm text-tiffany-dark tracking-[0.35em]">Step 03 — Your Coloring</p>
        <h2 className="font-display font-light text-ink leading-[1.05]" style={{ fontSize: 'clamp(28px, 4.5vw, 48px)' }}>
          Color is your most<br /><em>powerful tool.</em>
        </h2>
      </motion.div>

      {/* Skin tone */}
      <div className="space-y-5">
        <label className="luxury-input-label">Your skin tone</label>
        <div className="flex gap-4 flex-wrap">
          {skinTones.map(t => (
            <button key={t.value} onClick={() => setSkinTone(t.value)}
              title={t.label}
              className={cn(
                'flex flex-col items-center gap-2 group',
              )}>
              <div className={cn(
                'w-12 h-12 rounded-full transition-all duration-200',
                skinTone === t.value ? 'ring-2 ring-gold ring-offset-2' : 'ring-1 ring-linen group-hover:ring-smoke'
              )} style={{ backgroundColor: t.hex }} />
              <span className={cn(
                'text-[9px] tracking-[0.2em] uppercase font-body transition-colors',
                skinTone === t.value ? 'text-tiffany-dark' : 'text-stone'
              )}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Undertone */}
      <div className="space-y-4">
        <label className="luxury-input-label">Undertone</label>
        <div className="grid sm:grid-cols-3 gap-2">
          {undertones.map(u => (
            <button key={u.value} onClick={() => setUndertone(u.value)}
              className={cn(
                'p-5 border text-left transition-all duration-200',
                undertone === u.value ? 'border-ink bg-ink text-ivory' : 'border-linen hover:border-smoke bg-warm-white'
              )}>
              <div className="w-8 h-2 mb-3 rounded-full" style={{ backgroundColor: u.bg }} />
              <p className={cn('text-[11px] tracking-[0.15em] uppercase font-body mb-1', undertone === u.value ? 'text-ivory' : 'text-ink')}>{u.label}</p>
              <p className={cn('text-[10px] font-body font-light', undertone === u.value ? 'text-ivory/60' : 'text-silver')}>{u.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Hair & Eye */}
      <div className="grid sm:grid-cols-2 gap-8">
        <div className="space-y-3">
          <label className="luxury-input-label">Hair color</label>
          <div className="flex flex-wrap gap-2">
            {hairColors.map(h => (
              <button key={h} onClick={() => setHairColor(h)}
                className={cn('luxury-chip', hairColor === h && 'active')}>
                {h}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <label className="luxury-input-label">Eye color</label>
          <div className="flex flex-wrap gap-2">
            {eyeColors.map(e => (
              <button key={e} onClick={() => setEyeColor(e)}
                className={cn('luxury-chip', eyeColor === e && 'active')}>
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Generate palette */}
      {skinTone && undertone && !showPalette && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <PatineButton onClick={generatePalette} loading={generating} variant="gold" size="lg">
            Reveal my power palette
          </PatineButton>
        </motion.div>
      )}

      {/* Palette reveal */}
      <AnimatePresence>
        {showPalette && palette.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="gold-rule-solid opacity-30" />
            <p className="text-label-sm text-tiffany-dark tracking-[0.3em]">Your power palette</p>
            <div className="flex flex-wrap gap-3">
              {palette.map((color, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 ring-1 ring-linen" style={{ backgroundColor: color }} />
                  <span className="text-[9px] text-silver font-body">{color}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    <div className="flex gap-4 items-center">
      <PatineButton onClick={() => onNext({ skin_tone: skinTone as Profile['skin_tone'], undertone: undertone as Profile['undertone'], hair_color: hairColor, eye_color: eyeColor, power_palette: palette })} size="lg">
          Continue — Step 04
        </PatineButton>
        {onBack && <button onClick={onBack} className="text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em]">← Back</button>}
      </div>
    </div>
  )
}
