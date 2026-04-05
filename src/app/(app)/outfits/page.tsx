'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/store'
import { PatineButton } from '@/components/ui/PatineButton'
import { OutfitDisplay } from '@/components/outfits/OutfitDisplay'
import { WeatherBadge } from '@/components/ui/WeatherBadge'
import { OutfitCardSkeleton } from '@/components/ui/SkeletonCard'
import type { Outfit, WardrobeItem, WeatherContext } from '@/types'

export default function OutfitsPage() {
  const router = useRouter()
  const { wardrobe, profile, weather } = useAppStore()
  const [outfits, setOutfits] = useState<Outfit[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const supabase = createClient()

  useEffect(() => { loadOutfits() }, [])

  const loadOutfits = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/welcome'); return }
    const { data } = await supabase.from('outfits').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20)
    if (data) setOutfits(data as Outfit[])
  }

  const generateOutfit = async () => {
    if (wardrobe.length === 0) { router.push('/wardrobe/add'); return }
    setGenerating(true)
    try {
      const res = await fetch('/api/outfits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ generate: true }) })
      const json = await res.json()
      if (json.outfit) setOutfits(prev => [json.outfit, ...prev])
    } catch (err) { console.error(err) }
    finally { setGenerating(false) }
  }

  const markFavorite = async (outfit: Outfit) => {
    await supabase.from('outfits').update({ is_favorite: !outfit.is_favorite }).eq('id', outfit.id)
    setOutfits(outfits.map(o => o.id === outfit.id ? { ...o, is_favorite: !o.is_favorite } : o))
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-end justify-between pb-10 border-b border-linen mb-12">
        <div>
          <p className="text-label-sm text-silver mb-3 tracking-[0.3em]">AI curated for you</p>
          <h1 className="font-display font-light text-ink leading-none" style={{ fontSize: 'clamp(36px, 6vw, 64px)' }}>
            Your looks
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {weather && <WeatherBadge weather={weather} />}
          <PatineButton onClick={generateOutfit} loading={generating} size="sm">
            {generating ? 'Curating' : 'New look'}
          </PatineButton>
        </div>
      </div>

      {generating && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
          <OutfitCardSkeleton />
        </motion.div>
      )}

      {outfits.length === 0 && !generating ? (
        <div className="py-24 text-center space-y-8 border border-linen">
          <div className="gold-rule-short mx-auto opacity-50" />
          <p className="font-display italic text-[28px] text-ink font-light">
            {wardrobe.length === 0 ? 'Add pieces to begin.' : 'Generate your first look.'}
          </p>
          <p className="text-body-sm text-stone max-w-xs mx-auto">
            {wardrobe.length === 0
              ? 'Your wardrobe is the foundation. Add your first pieces to unlock AI styling.'
              : 'Your personal stylist will curate looks from what you already own.'}
          </p>
          <PatineButton onClick={generateOutfit} variant={wardrobe.length > 0 ? 'primary' : 'secondary'} size="lg">
            {wardrobe.length === 0 ? 'Add to wardrobe' : 'Generate a look'}
          </PatineButton>
          <div className="gold-rule-short mx-auto opacity-50" />
        </div>
      ) : (
        <div className="space-y-px bg-linen">
          {outfits.map((outfit, i) => (
            <motion.div key={outfit.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
              <OutfitCard outfit={outfit} wardrobe={wardrobe} weather={weather} onFavorite={markFavorite} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

function OutfitCard({ outfit, wardrobe, weather, onFavorite }: {
  outfit: Outfit
  wardrobe: WardrobeItem[]
  weather: WeatherContext | null
  onFavorite: (o: Outfit) => void
}) {
  return (
    <div className="bg-warm-white">
      {/* Card header */}
      <div className="flex items-center justify-between px-8 py-5 border-b border-linen">
        <div className="flex items-center gap-6">
          <span className="font-display text-[11px] text-stone tracking-[0.15em]">
            {new Date(outfit.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
          <h3 className="font-display italic text-[20px] text-ink font-light">{outfit.name || 'Untitled Look'}</h3>
          {outfit.is_favorite && <span className="text-[9px] tracking-[0.2em] uppercase text-tiffany-dark font-body">Saved</span>}
        </div>
        <div className="flex items-center gap-3">
          {outfit.occasion && (
            <span className="text-[9px] tracking-[0.2em] uppercase text-silver font-body border border-linen px-3 py-1">{outfit.occasion}</span>
          )}
          <button onClick={() => onFavorite(outfit)}
            className={`text-[10px] tracking-[0.2em] uppercase font-body transition-colors ${outfit.is_favorite ? 'text-tiffany-dark' : 'text-stone hover:text-tiffany-dark'}`}>
            {outfit.is_favorite ? '★ Saved' : '☆ Save'}
          </button>
        </div>
      </div>

      {/* Pieces */}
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
          <p className="text-label-sm text-tiffany-dark mb-2 tracking-[0.25em]">Stylist note</p>
          <p className="text-body-sm text-graphite italic">{outfit.ai_style_note}</p>
        </div>
      )}
    </div>
  )
}
