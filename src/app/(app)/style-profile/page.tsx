'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { Transition } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/store'
import { PatineButton } from '@/components/ui/PatineButton'
import type { Profile } from '@/types'

const EASE = [0.16, 1, 0.3, 1] as Transition['ease']

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: EASE } as Transition })
}

export default function StyleProfilePage() {
  const router = useRouter()
  const { profile, setProfile, wardrobe } = useAppStore()
  const [loading, setLoading] = useState(!profile)
  const supabase = createClient()

  useEffect(() => {
    if (!profile) loadProfile()
  }, [])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/welcome'); return }
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) setProfile(data as Profile)
    setLoading(false)
  }

  const totalWears = wardrobe.reduce((sum, i) => sum + (i.wear_count || 0), 0)
  const totalValue = wardrobe.reduce((sum, i) => sum + (i.cost || 0), 0)
  const avgCpw = totalWears > 0 && totalValue > 0 ? (totalValue / totalWears).toFixed(0) : null
  const mostWorn = wardrobe.sort((a, b) => (b.wear_count || 0) - (a.wear_count || 0))[0]
  const confidencePieces = wardrobe.filter(i => i.confidence_level && i.confidence_level >= 4)

  if (loading) {
    return (
      <div className="animate-[shimmer_2.4s_ease-in-out_infinite]">
        <div className="h-16 w-64 bg-ecru mb-4" />
        <div className="h-4 w-48 bg-ecru" />
      </div>
    )
  }

  return (
    <motion.div initial="hidden" animate="visible" className="max-w-3xl space-y-0">

      {/* Masthead */}
      <motion.div custom={0} variants={fadeUp} className="pb-12 border-b border-linen">
        <p className="text-label-sm text-silver mb-3 tracking-[0.3em]">Your style identity</p>
        <h1 className="font-display font-light text-ink leading-none" style={{ fontSize: 'clamp(36px, 6vw, 64px)' }}>
          {profile?.name || 'Your'}<em>&apos;s</em><br />style profile
        </h1>
      </motion.div>

      {/* Manifesto */}
      {profile?.style_story && (
        <motion.div custom={1} variants={fadeUp} className="py-16 border-b border-linen">
          <p className="text-label-sm text-tiffany-dark mb-8 tracking-[0.35em]">Your style manifesto</p>
          <p className="font-display italic font-light text-ink leading-[1.5]"
            style={{ fontSize: 'clamp(20px, 3.5vw, 30px)' }}>
            &ldquo;{profile.style_story}&rdquo;
          </p>
          <p className="font-display italic text-[14px] text-silver mt-6">— Patiné</p>
        </motion.div>
      )}

      {/* Power Palette */}
      {profile?.power_palette && profile.power_palette.length > 0 && (
        <motion.div custom={2} variants={fadeUp} className="py-16 border-b border-linen">
          <div className="flex items-start justify-between mb-8">
            <div>
              <p className="text-label-sm text-tiffany-dark mb-2 tracking-[0.35em]">Power palette</p>
              <p className="font-display text-[22px] text-ink italic">Your best colors</p>
            </div>
            <p className="text-label-sm text-stone tracking-[0.2em]">Calculated for your coloring</p>
          </div>
          <div className="flex gap-3">
            {profile.power_palette.map((color, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 ring-1 ring-linen" style={{ backgroundColor: color }} />
                <span className="text-[8px] text-silver font-body max-w-[48px] text-center leading-tight">{color}</span>
              </div>
            ))}
          </div>
          {profile.caution_palette && profile.caution_palette.length > 0 && (
            <div className="mt-8 pt-8 border-t border-linen">
              <p className="text-label-sm text-silver mb-4 tracking-[0.25em]">Approach with care</p>
              <div className="flex gap-3">
                {profile.caution_palette.map((color, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 ring-1 ring-linen opacity-60" style={{ backgroundColor: color }} />
                    <span className="text-[8px] text-stone font-body font-medium max-w-[32px] text-center leading-tight">{color}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Style vibes */}
      {profile?.style_vibes && profile.style_vibes.length > 0 && (
        <motion.div custom={3} variants={fadeUp} className="py-16 border-b border-linen">
          <p className="text-label-sm text-tiffany-dark mb-8 tracking-[0.35em]">Your style soul</p>
          <div className="flex flex-wrap gap-2">
            {profile.style_vibes.map(vibe => (
              <span key={vibe} className="px-5 py-2 border border-linen text-[10px] tracking-[0.2em] uppercase font-body text-smoke">{vibe}</span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <motion.div custom={4} variants={fadeUp} className="py-16 border-b border-linen">
        <p className="text-label-sm text-tiffany-dark mb-8 tracking-[0.35em]">Wardrobe intelligence</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-linen">
          {[
            { label: 'Total pieces',   value: wardrobe.length.toString() },
            { label: 'Total wears',    value: totalWears.toString() },
            { label: 'Avg cost/wear',  value: avgCpw ? `$${avgCpw}` : '—' },
            { label: 'Wardrobe value', value: totalValue > 0 ? `$${totalValue.toLocaleString()}` : '—' },
          ].map(s => (
            <div key={s.label} className="bg-warm-white p-6 space-y-2">
              <p className="text-label-sm text-silver tracking-[0.25em]">{s.label}</p>
              <p className="font-display text-[32px] font-light text-ink">{s.value}</p>
            </div>
          ))}
        </div>
        {mostWorn && (
          <div className="mt-px bg-warm-white p-6 border-t-0 flex items-center gap-6">
            <p className="text-label-sm text-tiffany-dark tracking-[0.25em]">Most loved</p>
            <p className="font-display italic text-[18px] text-ink">{mostWorn.name}</p>
            <p className="text-body-sm text-silver ml-auto">{mostWorn.wear_count} wears</p>
          </div>
        )}
      </motion.div>

      {/* Confidence pieces */}
      {confidencePieces.length > 0 && (
        <motion.div custom={5} variants={fadeUp} className="py-16 border-b border-linen">
          <div className="flex items-start justify-between mb-8">
            <div>
              <p className="text-label-sm text-gold mb-2 tracking-[0.35em]">Confidence pieces</p>
              <p className="font-display text-[22px] text-ink italic">What makes you unstoppable</p>
            </div>
          </div>
          <div className="p-8" style={{ backgroundColor: 'var(--color-tiffany-whisper)', border: '1px solid var(--color-tiffany-pale)' }}>
            <p className="text-body-sm text-smoke italic mb-6">
              &ldquo;These pieces are your wardrobe&apos;s anchor. Everything else orbits them.&rdquo;
            </p>
            <div className="flex flex-wrap gap-2">
              {confidencePieces.map(item => (
                <span key={item.id} className="px-4 py-2 border text-[10px] tracking-[0.2em] uppercase font-body text-tiffany-dark" style={{ borderColor: 'var(--color-tiffany-pale)' }}>
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Settings link */}
      <motion.div custom={6} variants={fadeUp} className="pt-12">
        <PatineButton onClick={() => router.push('/settings')} variant="ghost" size="md">
          Edit your profile →
        </PatineButton>
      </motion.div>

    </motion.div>
  )
}
