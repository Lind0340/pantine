'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/store'
import { PatineButton } from '@/components/ui/PatineButton'
import { WardrobeItemSkeleton } from '@/components/ui/SkeletonCard'
import { cn } from '@/lib/utils'
import type { WardrobeItem } from '@/types'

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Dresses', 'Outerwear', 'Shoes', 'Accessories', 'Bags', 'Jewelry']
const SORT_OPTIONS = [
  { value: 'recent',    label: 'Most recent' },
  { value: 'worn',      label: 'Most worn' },
  { value: 'unworn',    label: 'Unworn first' },
  { value: 'confidence', label: 'Confidence pieces' },
]

export default function WardrobePage() {
  const router = useRouter()
  const { wardrobe, setWardrobe } = useAppStore()
  const [loading, setLoading] = useState(wardrobe.length === 0)
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('recent')
  const [view, setView] = useState<2 | 3>(3)
  const [selected, setSelected] = useState<WardrobeItem | null>(null)
  const supabase = createClient()

  useEffect(() => {
    loadWardrobe()
  }, [])

  const loadWardrobe = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/welcome'); return }
    const { data } = await supabase.from('wardrobe_items').select('*').eq('user_id', user.id)
    if (data) setWardrobe(data as WardrobeItem[])
    setLoading(false)
  }

  const filtered = wardrobe
    .filter(item => category === 'All' || item.category.toLowerCase() === category.toLowerCase())
    .sort((a, b) => {
      if (sort === 'worn')       return (b.wear_count || 0) - (a.wear_count || 0)
      if (sort === 'unworn')     return (a.wear_count || 0) - (b.wear_count || 0)
      if (sort === 'confidence') return (b.confidence_level || 0) - (a.confidence_level || 0)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  const handleDelete = async (id: string) => {
    await supabase.from('wardrobe_items').delete().eq('id', id)
    setWardrobe(wardrobe.filter(w => w.id !== id))
    setSelected(null)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-end justify-between pb-10 border-b border-linen mb-10">
        <div>
          <p className="text-label-sm text-silver mb-3 tracking-[0.3em]">Your collection</p>
          <h1 className="font-display font-light text-ink leading-none" style={{ fontSize: 'clamp(36px, 6vw, 64px)' }}>
            Wardrobe
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-label-sm text-silver tracking-[0.25em]">{wardrobe.length} pieces</span>
          <Link href="/wardrobe/add">
            <PatineButton size="sm">Add piece</PatineButton>
          </Link>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex items-center justify-between gap-6 mb-10 overflow-x-auto pb-2">
        <div className="flex gap-1.5 shrink-0">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={cn('luxury-chip whitespace-nowrap', category === cat && 'active')}>
              {cat}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <select value={sort} onChange={e => setSort(e.target.value)}
            className="text-[10px] tracking-[0.2em] uppercase font-body text-silver bg-transparent border-none outline-none cursor-pointer hover:text-ink transition-colors">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <div className="flex border border-linen">
            {([2, 3] as const).map(v => (
              <button key={v} onClick={() => setView(v)}
                className={cn('w-8 h-8 text-[10px] font-body transition-all', view === v ? 'bg-ink text-ivory' : 'text-silver hover:text-ink')}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className={cn('grid gap-px bg-linen', view === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
          {[...Array(6)].map((_, i) => <WardrobeItemSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState category={category} />
      ) : (
        <div className={cn('grid gap-px bg-linen', view === 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2')}>
          {filtered.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
            >
              <WardrobeItemCard item={item} onClick={() => setSelected(item)} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Item detail panel */}
      {selected && (
        <ItemDetailPanel item={selected} onClose={() => setSelected(null)} onDelete={handleDelete} />
      )}
    </div>
  )
}

function WardrobeItemCard({ item, onClick }: { item: WardrobeItem; onClick: () => void }) {
  const img = item.image_url_bg_removed || item.image_url

  return (
    <button onClick={onClick} className="group bg-warm-white w-full text-left hover:bg-surface-3 transition-colors duration-300">
      {/* Image */}
      <div className="relative aspect-[3/4] bg-surface-3 overflow-hidden">
        {img ? (
          <Image src={img} alt={item.name} fill className="object-cover group-hover:scale-[1.02] transition-transform duration-500" sizes="(max-width: 768px) 50vw, 33vw" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-ecru">
            <div className="w-16 h-24" style={{ backgroundColor: item.primary_color || '#DDD8CE' }} />
          </div>
        )}
        {/* Overlays */}
        {item.wear_count > 0 && (
          <div className="absolute top-3 right-3 bg-ink/70 text-ivory text-[9px] tracking-[0.15em] px-2 py-1 font-body">
            ×{item.wear_count}
          </div>
        )}
        {item.confidence_level && item.confidence_level >= 4 && (
          <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-tiffany" title="Confidence piece" />
        )}
        {/* Colors */}
        {item.colors && item.colors.length > 0 && (
          <div className="absolute bottom-3 left-3 flex gap-1">
            {item.colors.slice(0, 3).map((c, i) => (
              <div key={i} className="w-3 h-3 rounded-full ring-1 ring-ivory/30" style={{ backgroundColor: c }} />
            ))}
          </div>
        )}
      </div>
      {/* Info */}
      <div className="p-4">
        <p className="text-[11px] text-ink font-body font-light leading-tight line-clamp-1">{item.name}</p>
        {item.brand && <p className="text-[10px] text-silver tracking-[0.1em] uppercase mt-0.5">{item.brand}</p>}
      </div>
    </button>
  )
}

function EmptyState({ category }: { category: string }) {
  return (
    <div className="py-24 text-center space-y-6">
      <div className="gold-rule-short mx-auto opacity-40" />
      <p className="font-display italic text-[24px] text-ink font-light">
        {category === 'All' ? 'Your wardrobe awaits.' : `No ${category.toLowerCase()} yet.`}
      </p>
      <p className="text-body-sm text-stone">
        {category === 'All' ? 'Begin building your style intelligence by adding your first pieces.' : 'Add your first piece in this category.'}
      </p>
      <Link href="/wardrobe/add">
        <PatineButton variant="secondary" size="md">Add a piece</PatineButton>
      </Link>
      <div className="gold-rule-short mx-auto opacity-40" />
    </div>
  )
}

function ItemDetailPanel({ item, onClose, onDelete }: { item: WardrobeItem; onClose: () => void; onDelete: (id: string) => void }) {
  const img = item.image_url_bg_removed || item.image_url

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
    >
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ y: 40 }}
        animate={{ y: 0 }}
        transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.4 }}
        className="relative bg-warm-white w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        {/* Close */}
        <button onClick={onClose} className="absolute top-5 right-5 z-10 text-label-sm text-silver hover:text-ink tracking-[0.25em]">
          Close
        </button>

        <div className="flex flex-col md:flex-row">
          {/* Image */}
          <div className="w-full md:w-64 aspect-[3/4] bg-surface-3 shrink-0 relative">
            {img ? (
              <Image src={img} alt={item.name} fill className="object-cover" sizes="256px" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-ecru">
                <div className="w-16 h-24" style={{ backgroundColor: item.primary_color || '#DDD8CE' }} />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex-1 p-8 space-y-8">
            <div>
              <p className="text-label-sm text-tiffany-dark mb-2 tracking-[0.3em]">{item.category}</p>
              <h3 className="font-display text-[28px] font-light text-ink italic">{item.name}</h3>
              {item.brand && <p className="text-[11px] tracking-[0.2em] uppercase text-silver mt-1">{item.brand}</p>}
            </div>

            <div className="gold-rule-solid opacity-20" />

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Times worn', value: item.wear_count || '0' },
                { label: 'Formality', value: item.formality || '—' },
                { label: 'Season', value: item.season?.join(', ') || '—' },
                { label: 'Cost per wear', value: item.cost_per_wear ? `$${item.cost_per_wear.toFixed(0)}` : '—' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-label-sm text-silver mb-1 tracking-[0.25em]">{s.label}</p>
                  <p className="text-body-sm text-ink capitalize">{s.value}</p>
                </div>
              ))}
            </div>

            {/* AI notes */}
            {item.ai_style_notes && (
              <div className="border-l-2 border-tiffany-dark pl-5">
                <p className="text-label-sm text-tiffany-dark mb-2 tracking-[0.25em]">Stylist note</p>
                <p className="text-body-sm text-graphite italic">{item.ai_style_notes}</p>
              </div>
            )}

            {/* Colors */}
            {item.colors && item.colors.length > 0 && (
              <div>
                <p className="text-label-sm text-silver mb-3 tracking-[0.25em]">Colors</p>
                <div className="flex gap-2">
                  {item.colors.map((c, i) => (
                    <div key={i} className="w-6 h-6 ring-1 ring-linen" title={c} style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            )}

            <div className="gold-rule-solid opacity-20" />

            {/* Actions */}
            <div className="flex gap-3">
              <PatineButton variant="secondary" size="sm" onClick={onClose}>Style this</PatineButton>
              <button onClick={() => { if (confirm('Remove this piece from your wardrobe?')) onDelete(item.id) }}
                className="text-[10px] tracking-[0.2em] uppercase text-stone hover:text-red-600 transition-colors">
                Remove
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
