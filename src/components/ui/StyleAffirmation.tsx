'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface StyleAffirmationProps {
  text: string
  onRegenerate?: () => Promise<void>
  className?: string
}

export function StyleAffirmation({ text, onRegenerate, className }: StyleAffirmationProps) {
  const [regenerating, setRegenerating] = useState(false)

  const handleRegenerate = async () => {
    if (!onRegenerate || regenerating) return
    setRegenerating(true)
    try { await onRegenerate() } finally { setRegenerating(false) }
  }

  return (
    <div className={cn('relative py-8 px-0', className)}>
      {/* Gold rule top */}
      <div className="gold-rule-solid mb-8 opacity-30" />

      <div className="flex items-start justify-between gap-8">
        <div className="flex-1">
          <p className="text-label-sm text-tiffany-dark mb-4 tracking-[0.3em]">Daily Affirmation</p>
          <AnimatePresence mode="wait">
            <motion.p
              key={text}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="font-display italic text-[22px] md:text-[28px] leading-[1.3] text-ink font-light"
            >
              {text}
            </motion.p>
          </AnimatePresence>
        </div>

        {onRegenerate && (
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="mt-8 text-label-sm text-stone hover:text-tiffany-dark transition-colors duration-300 tracking-widest uppercase disabled:opacity-30 shrink-0"
          >
            {regenerating ? '···' : 'Refresh'}
          </button>
        )}
      </div>

      {/* Gold rule bottom */}
      <div className="gold-rule-solid mt-8 opacity-30" />
    </div>
  )
}
