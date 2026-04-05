'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { PatineButton } from '@/components/ui/PatineButton'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'

interface StepProps {
  data: Partial<Profile>
  onNext: (data?: Partial<Profile>) => void
  onBack?: () => void
}

export function Step6Manifesto({ data, onNext, onBack }: StepProps) {
  const [manifesto, setManifesto] = useState('')
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const supabase = createClient()

  useEffect(() => {
    generateManifesto()
  }, [])

  const generateManifesto = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/style-profile/manifesto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      setManifesto(json.manifesto || '')
    } catch { setManifesto(`${data.name || 'You'} have something most people spend decades building — a clear, quiet sense of self. We are going to build a wardrobe that reflects who you already are, and deepens with every passing season. Welcome to Patiné.`) }
    finally { setLoading(false) }
  }

  const handleComplete = async () => {
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('profiles').upsert({
          id: user.id,
          ...data,
          style_story: manifesto,
          onboarding_complete: true,
          onboarding_step: 6,
          updated_at: new Date().toISOString(),
        })
      }
      onNext({ style_story: manifesto })
    } catch (err) {
      console.error(err)
      onNext({ style_story: manifesto })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-full flex items-center justify-center px-8 md:px-16 py-16">
      <div className="max-w-2xl w-full space-y-16">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
          <p className="text-label-sm text-tiffany-dark tracking-[0.35em]">Step 06 — Your Manifesto</p>
        </motion.div>

        {loading ? (
          <div className="space-y-6">
            <div className="gold-rule-solid opacity-20" />
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`h-8 bg-ecru animate-[shimmer_2.4s_ease-in-out_infinite] ${i === 4 ? 'w-2/3' : 'w-full'}`} />
              ))}
            </div>
            <div className="gold-rule-solid opacity-20" />
            <p className="text-label-sm text-silver tracking-[0.25em] text-center">Composing your style story...</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-10"
          >
            {/* The letter */}
            <div className="space-y-6">
              <div className="gold-rule-solid opacity-25" />
              <p className="font-display italic font-light text-ink leading-[1.5]"
                style={{ fontSize: 'clamp(20px, 3.5vw, 30px)' }}>
                {manifesto}
              </p>
              <div className="gold-rule-solid opacity-25" />
            </div>

            {/* Signature */}
            <div className="flex items-center justify-between">
              <p className="font-display italic text-[16px] text-silver">— Patiné</p>
              <p className="text-label-sm text-stone tracking-[0.25em]">{new Date().getFullYear()}</p>
            </div>

            {/* CTA */}
            <div className="pt-4 space-y-4">
              <PatineButton onClick={handleComplete} loading={saving} size="xl" className="w-full justify-center">
                Build my wardrobe
              </PatineButton>
              {onBack && (
                <button onClick={onBack} className="w-full text-center text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em]">← Revisit</button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
