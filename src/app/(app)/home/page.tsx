'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/store'
import { PatineButton } from '@/components/ui/PatineButton'
import { PatineCard } from '@/components/ui/PatineCard'
import { StyleAffirmation } from '@/components/ui/StyleAffirmation'
import { WeatherBadge } from '@/components/ui/WeatherBadge'
import { HomeHeaderSkeleton, OutfitCardSkeleton } from '@/components/ui/SkeletonCard'
import { OutfitDisplay } from '@/components/outfits/OutfitDisplay'
import { getGreeting, formatDate } from '@/lib/utils'
import type { Transition } from 'framer-motion'
import type { Profile, WardrobeItem, Outfit, WeatherContext } from '@/types'

const EASE = [0.16, 1, 0.3, 1] as Transition['ease']

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.6, ease: EASE } as Transition })
}

export default function HomePage() {
  const router = useRouter()
  const { profile, setProfile, wardrobe, setWardrobe, weather, setWeather, todaysOutfit, setTodaysOutfit } = useAppStore()
  const [affirmation, setAffirmation] = useState('')
  const [loadingProfile, setLoadingProfile] = useState(!profile)
  const [loadingOutfit, setLoadingOutfit] = useState(false)
  const [recentOutfits, setRecentOutfits] = useState<Outfit[]>([])
  const [insights, setInsights] = useState<string[]>([])
  const supabase = createClient()

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/welcome'); return }

    const [profileResult, wardrobeResult, outfitsResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('wardrobe_items').select('*').eq('user_id', user.id).order('wear_count', { ascending: false }),
      supabase.from('outfits').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(6),
    ])

    if (profileResult.data) {
      setProfile(profileResult.data as Profile)
      setLoadingProfile(false)
      if (profileResult.data.home_city) {
        fetch(`/api/weather?city=${encodeURIComponent(profileResult.data.home_city)}&country=${profileResult.data.home_country || ''}`)
          .then(r => r.json()).then((w: WeatherContext) => setWeather(w)).catch(() => {})
      }
    }
    if (wardrobeResult.data) {
      setWardrobe(wardrobeResult.data as WardrobeItem[])
      generateInsights(wardrobeResult.data as WardrobeItem[], profileResult.data as Profile)
    }
    if (outfitsResult.data) setRecentOutfits(outfitsResult.data as Outfit[])

    fetch('/api/affirmations').then(r => r.json()).then(d => setAffirmation(d.affirmation || '')).catch(() => {})
  }

  const generateInsights = (items: WardrobeItem[], p: Profile | null) => {
    const ins: string[] = []
    if (!items?.length) return
    const mostWorn = items[0]
    if (mostWorn?.wear_count > 0 && mostWorn?.cost) {
      ins.push(`Your ${mostWorn.name} has been worn ${mostWorn.wear_count} times — at $${(mostWorn.cost / mostWorn.wear_count).toFixed(0)} per wear, a remarkable return.`)
    }
    const unworn = items.find(i => i.wear_count === 0)
    if (unworn) ins.push(`Your ${unworn.name} awaits its moment. Let us style it today.`)
    setInsights(ins.slice(0, 2))
  }

  const generateTodaysOutfit = async () => {
    if (wardrobe.length === 0) { router.push('/wardrobe/add'); return }
    setLoadingOutfit(true)
    try {
      const res = await fetch('/api/outfits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ generate: true }) })
      const data = await res.json()
      if (data.outfit) setTodaysOutfit(data.outfit)
    } catch (err) { console.error(err) }
    finally { setLoadingOutfit(false) }
  }

  const regenerateAffirmation = async () => {
    const res = await fetch('/api/affirmations')
    const data = await res.json()
    setAffirmation(data.affirmation || '')
  }

  return (
    <motion.div initial="hidden" animate="visible" className="space-y-0">

      {/* ── HERO MASTHEAD ────────────────────────────────────── */}
      <motion.div custom={0} variants={fadeUp}>
        {/* Full-bleed editorial header with atmospheric image */}
        <div className="relative overflow-hidden mb-0" style={{ height: 'clamp(220px, 32vw, 340px)' }}>
          {/* Background image */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1600&q=80')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 40%',
            }}
          />
          {/* Warm overlay */}
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(8,28,27,0.52)' }} />
          {/* Bottom fade to content bg */}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--color-ivory) 0%, transparent 35%)' }} />
          {/* Content */}
          <div className="absolute inset-0 flex flex-col justify-end px-0 pb-8">
            {loadingProfile ? (
              <div className="space-y-2">
                <div className="h-3 w-32 bg-ivory/20 animate-pulse" />
                <div className="h-10 w-56 bg-ivory/20 animate-pulse" />
              </div>
            ) : (
              <div className="flex items-end justify-between gap-8">
                <div>
                  <p className="font-body font-medium uppercase mb-3" style={{ fontSize: '9px', letterSpacing: '0.3em', color: 'rgba(250,247,242,0.6)' }}>
                    {formatDate(new Date())}
                  </p>
                  <h1
                    className="font-display font-light leading-none"
                    style={{ fontSize: 'clamp(36px, 5.5vw, 60px)', color: 'var(--color-ivory)', textShadow: '0 2px 20px rgba(0,0,0,0.25)' }}
                  >
                    {getGreeting()},<br />
                    <em>{profile?.name || 'you'}.</em>
                  </h1>
                </div>
                <div className="flex flex-col items-end gap-3 pb-1">
                  {weather && <WeatherBadge weather={weather} unit={profile?.temperature_unit === 'celsius' ? 'c' : 'f'} dark />}
                  <Link href="/wardrobe/add">
                    <PatineButton variant="outline-light" size="sm">Add Piece</PatineButton>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── AFFIRMATION ───────────────────────────────────────── */}
      {affirmation && (
        <motion.div custom={1} variants={fadeUp}>
          <StyleAffirmation text={affirmation} onRegenerate={regenerateAffirmation} />
        </motion.div>
      )}

      {/* ── TODAY'S LOOK ──────────────────────────────────────── */}
      <motion.div custom={2} variants={fadeUp} className="pt-12">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="font-display text-[28px] font-light text-ink italic">Today&apos;s look</h2>
          <span className="text-label-sm text-silver tracking-[0.3em]">AI Curated</span>
        </div>

        {loadingOutfit ? (
          <OutfitCardSkeleton />
        ) : todaysOutfit ? (
          <OutfitHeroCard outfit={todaysOutfit} wardrobe={wardrobe} onRegenerate={generateTodaysOutfit} weather={weather} />
        ) : (
          <DailyOutfitPrompt hasWardrobe={wardrobe.length > 0} onGenerate={generateTodaysOutfit} loading={loadingOutfit} />
        )}
      </motion.div>

      {/* ── INTELLIGENCE ──────────────────────────────────────── */}
      {insights.length > 0 && (
        <motion.div custom={3} variants={fadeUp} className="pt-16">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-display text-[28px] font-light text-ink">Style intelligence</h2>
            <div className="gold-rule-short opacity-60" />
          </div>
          <div className="grid md:grid-cols-2 gap-px bg-linen">
            {insights.map((insight, i) => (
              <div key={i} className="bg-ivory p-8">
                <p className="text-label-sm text-tiffany-dark mb-4 tracking-[0.3em]">{String(i + 1).padStart(2, '0')}</p>
                <p className="font-display italic text-[18px] text-ink font-light leading-relaxed">{insight}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── RECENT OUTFITS ────────────────────────────────────── */}
      {recentOutfits.length > 0 && (
        <motion.div custom={4} variants={fadeUp} className="pt-16">
          <div className="flex items-baseline justify-between mb-8">
            <h2 className="font-display text-[28px] font-light text-ink">Recent looks</h2>
            <Link href="/outfits" className="text-label-sm text-stone hover:text-tiffany-dark transition-colors tracking-[0.25em]">
              View all
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-px bg-linen">
            {recentOutfits.slice(0, 3).map((outfit, i) => (
              <Link key={outfit.id} href="/outfits">
                <div className="bg-ivory p-6 h-full group hover:bg-warm-white transition-colors duration-300">
                  <p className="text-label-sm text-silver mb-3 tracking-[0.25em]">Look {String(i + 1).padStart(2, '0')}</p>
                  <p className="font-display text-[18px] text-ink italic font-light leading-snug group-hover:text-tiffany-dark transition-colors duration-300">
                    {outfit.name || 'Untitled look'}
                  </p>
                  <p className="text-[11px] text-silver mt-3 tracking-wide">
                    {outfit.item_ids?.length || 0} pieces
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── QUICK ACTIONS ─────────────────────────────────────── */}
      <motion.div custom={5} variants={fadeUp} className="pt-16 pb-4">
        <div className="gold-rule-solid opacity-20 mb-12" />
        <div className="flex flex-wrap gap-3">
          {[
            { href: '/wardrobe/add',  label: 'Add to wardrobe' },
            { href: '/travel',        label: 'Plan a trip' },
            { href: '/outfits',       label: 'Get today\'s look' },
            { href: '/style-profile', label: 'My style profile' },
          ].map(({ href, label }) => (
            <Link key={href} href={href}>
              <PatineButton variant="ghost" size="sm">{label}</PatineButton>
            </Link>
          ))}
        </div>
      </motion.div>

    </motion.div>
  )
}

function DailyOutfitPrompt({ hasWardrobe, onGenerate, loading }: {
  hasWardrobe: boolean; onGenerate: () => void; loading: boolean
}) {
  return (
    <div className="border border-linen bg-warm-white p-10 md:p-16 text-center space-y-8">
      <div className="gold-rule-short mx-auto opacity-50" />
      <div className="space-y-3">
        <p className="font-display italic text-[32px] text-ink font-light leading-tight">
          {hasWardrobe ? 'Your look awaits.' : 'Begin your wardrobe.'}
        </p>
        <p className="text-body-sm text-stone max-w-sm mx-auto">
          {hasWardrobe
            ? 'Let your stylist curate something beautiful from what you already own.'
            : 'Add your first pieces and Patiné will begin building your style intelligence.'}
        </p>
      </div>
      <PatineButton onClick={onGenerate} loading={loading} size="lg" variant="primary">
        {loading ? 'Curating your look' : hasWardrobe ? 'Generate today\'s look' : 'Add first piece'}
      </PatineButton>
      <div className="gold-rule-short mx-auto opacity-50" />
    </div>
  )
}

function OutfitHeroCard({ outfit, wardrobe, onRegenerate, weather }: {
  outfit: Outfit; wardrobe: WardrobeItem[]; onRegenerate: () => void; weather: WeatherContext | null
}) {
  const [wornToday, setWornToday] = useState(outfit.worn_date === new Date().toISOString().split('T')[0])
  const supabase = createClient()

  const markWorn = async () => {
    await supabase.from('outfits').update({ worn_date: new Date().toISOString().split('T')[0], worn_count: (outfit.worn_count || 0) + 1 }).eq('id', outfit.id)
    setWornToday(true)
  }

  return (
    <div className="border border-linen bg-warm-white">
      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-5 border-b border-linen">
        <div className="flex items-center gap-6">
          <p className="text-label-sm text-tiffany-dark tracking-[0.3em]">Today</p>
          <h3 className="font-display italic text-[22px] text-ink font-light">{outfit.name}</h3>
        </div>
        <div className="flex items-center gap-4">
          {weather && <WeatherBadge weather={weather} />}
        </div>
      </div>

      {/* Garments */}
      <div className="px-8 py-8">
        <OutfitDisplay outfit={outfit} wardrobe={wardrobe} />
      </div>

      {/* Rationale */}
      {outfit.ai_rationale && (
        <div className="px-8 pb-6 border-t border-linen pt-6">
          <p className="text-body-md text-graphite leading-relaxed">{outfit.ai_rationale}</p>
        </div>
      )}

      {/* Style tip */}
      {outfit.ai_style_note && (
        <div className="mx-8 mb-6 bg-tiffany-whisper p-5 border-l-2 border-tiffany-dark">
          <p className="text-label-sm text-tiffany-dark mb-2 tracking-[0.3em]">Stylist note</p>
          <p className="text-body-sm text-graphite italic">{outfit.ai_style_note}</p>
        </div>
      )}

      {/* Confidence note */}
      {outfit.ai_confidence_note && (
        <div className="mx-8 mb-8 border border-tiffany-dark p-5 bg-tiffany-whisper" style={{ borderColor: 'var(--color-tiffany-pale)', backgroundColor: 'var(--color-tiffany-whisper)' }}>
          <p className="text-body-sm text-smoke">{outfit.ai_confidence_note}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-px border-t border-linen">
        <button
          onClick={markWorn}
          disabled={wornToday}
          className="flex-1 py-4 text-label-sm tracking-[0.2em] text-smoke hover:text-ink hover:bg-surface-3 transition-all duration-300 disabled:opacity-40 disabled:cursor-default"
        >
          {wornToday ? '✓  Wearing today' : 'Wearing this today'}
        </button>
        <div className="w-px bg-linen" />
        <button
          onClick={onRegenerate}
          className="flex-1 py-4 text-label-sm tracking-[0.2em] text-silver hover:text-ink hover:bg-surface-3 transition-all duration-300"
        >
          Try another look
        </button>
        <div className="w-px bg-linen" />
        <Link href="/outfits" className="flex-1 py-4 text-label-sm tracking-[0.2em] text-stone hover:text-tiffany-dark text-center transition-all duration-300">
          Save look
        </Link>
      </div>
    </div>
  )
}
