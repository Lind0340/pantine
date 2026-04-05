'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { Outfit, WardrobeItem } from '@/types'

interface OutfitDisplayProps {
  outfit: Outfit
  wardrobe: WardrobeItem[]
  className?: string
}

export function OutfitDisplay({ outfit, wardrobe, className }: OutfitDisplayProps) {
  const items = outfit.item_ids
    .map(id => wardrobe.find(w => w.id === id))
    .filter(Boolean) as WardrobeItem[]

  if (items.length === 0) {
    return (
      <div className={cn('py-8 text-center', className)}>
        <p className="text-label-sm text-silver tracking-[0.2em]">Loading pieces...</p>
      </div>
    )
  }

  return (
    <div className={cn('flex gap-4 overflow-x-auto pb-2', className)}>
      {items.map((item, i) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex-shrink-0"
        >
          <GarmentTile item={item} />
        </motion.div>
      ))}
    </div>
  )
}

function GarmentTile({ item }: { item: WardrobeItem }) {
  const imageUrl = item.image_url_bg_removed || item.image_url

  return (
    <div className="flex flex-col gap-3 w-28">
      {/* Image */}
      <div className="w-28 h-36 bg-surface-3 relative overflow-hidden border border-linen/60">
        {imageUrl ? (
          <Image src={imageUrl} alt={item.name} fill className="object-cover" sizes="112px" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {/* Elegant color block placeholder */}
            <div
              className="w-10 h-16"
              style={{ backgroundColor: item.primary_color || '#E8E3DA' }}
            />
          </div>
        )}
        {/* Category tag */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-ink/20 to-transparent pt-4 pb-1.5 px-2">
          <p className="text-[8px] tracking-[0.2em] uppercase text-ivory/70">{item.category}</p>
        </div>
      </div>
      {/* Name */}
      <p className="text-[11px] font-body font-light text-graphite leading-tight line-clamp-2">{item.name}</p>
    </div>
  )
}
