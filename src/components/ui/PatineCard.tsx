'use client'

import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

type CardVariant = 'default' | 'elevated' | 'wardrobe-item' | 'outfit' | 'travel' | 'gold' | 'dark' | 'editorial'

interface PatineCardProps {
  variant?: CardVariant
  hover?: boolean
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

const variants: Record<CardVariant, string> = {
  default:        'bg-warm-white border border-linen',
  elevated:       'bg-warm-white shadow-luxury-md border border-ecru/50',
  'wardrobe-item':'bg-warm-white border border-linen overflow-hidden',
  outfit:         'bg-surface-2 border border-ecru',
  travel:         'bg-warm-white border border-linen',
  gold:           'bg-tiffany-whisper border border-tiffany',
  dark:           'border border-graphite text-ivory bg-charcoal',
  editorial:      'bg-transparent border-t border-linen',
}

export const PatineCard = forwardRef<HTMLDivElement, PatineCardProps>(
  ({ variant = 'default', hover = false, children, className, onClick }, ref) => {
    if (hover || onClick) {
      return (
        <motion.div
          ref={ref}
          whileHover={{ y: -2, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
          onClick={onClick}
          className={cn(
            'transition-shadow duration-300',
            onClick && 'cursor-pointer',
            variants[variant],
            className
          )}
        >
          {children}
        </motion.div>
      )
    }

    return (
      <div
        ref={ref}
        onClick={onClick}
        className={cn(
          onClick && 'cursor-pointer',
          variants[variant],
          className
        )}
      >
        {children}
      </div>
    )
  }
)
PatineCard.displayName = 'PatineCard'
