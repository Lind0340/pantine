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

export function Step1Introduction({ data, onNext }: StepProps) {
  const [name, setName] = useState(data.name || '')
  const [goals, setGoals] = useState(data.style_goals || '')
  const [reflection, setReflection] = useState('')
  const [loading, setLoading] = useState(false)
  const [showReflection, setShowReflection] = useState(false)

  const handleContinue = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/style-profile/onboarding-reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), style_goals: goals }),
      })
      const json = await res.json()
      setReflection(json.reflection || '')
      setShowReflection(true)
    } catch {
      setShowReflection(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-8 md:px-16 py-16 md:py-20">
      {!showReflection ? (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="space-y-14">
          <div className="space-y-4">
            <p className="text-label-sm text-tiffany-dark tracking-[0.35em]">Step 01 — Introduction</p>
            <h2 className="font-display font-light text-ink leading-[1.05]" style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>
              Let&apos;s get to<br /><em>know you.</em>
            </h2>
            <p className="text-body-md text-stone max-w-sm">
              This isn&apos;t a style quiz. This is the beginning of understanding you.
            </p>
          </div>

          <div className="space-y-10">
            <div>
              <label className="luxury-input-label">Your name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="First name" className="luxury-input" />
            </div>
            <div>
              <label className="luxury-input-label">What do you hope people notice when you walk into a room?</label>
              <textarea value={goals} onChange={e => setGoals(e.target.value)} placeholder="Your presence, your confidence, something specific about you..." rows={3} className="luxury-textarea w-full" />
            </div>
          </div>

          <PatineButton onClick={handleContinue} disabled={!name.trim()} loading={loading} size="lg">
            {loading ? 'Reflecting' : 'Continue'}
          </PatineButton>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="space-y-14">
          <div>
            <p className="text-label-sm text-tiffany-dark tracking-[0.35em] mb-8">For you, {name}</p>
            {reflection && (
              <div className="border-l-2 border-tiffany-dark pl-8">
                <p className="font-display italic font-light text-ink leading-relaxed" style={{ fontSize: 'clamp(20px, 3vw, 30px)' }}>
                  &ldquo;{reflection}&rdquo;
                </p>
              </div>
            )}
          </div>
          <div className="gold-rule-solid opacity-20" />
          <PatineButton onClick={() => onNext({ name: name.trim(), style_goals: goals })} size="lg">
            Continue — Step 02
          </PatineButton>
        </motion.div>
      )}
    </div>
  )
}
