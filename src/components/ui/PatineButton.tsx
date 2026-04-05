'use client'

import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'gold' | 'outline-light'
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl'

interface PatineButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: React.ReactNode
  iconRight?: React.ReactNode
}

/*
 * LUXURY BUTTON PHILOSOPHY:
 * – Primary: deep cognac bg, ivory text. On hover: slightly lighter cognac.
 *   This is a solid button but uses the warm palette, never cold/grey.
 * – Secondary: transparent, hairline cognac border, cognac text.
 *   On hover: cognac fill slides in.
 * – Ghost: transparent, no border, muted text. Hover: text darkens.
 * – Gold: transparent, hairline gold border, gold text.
 *   On hover: very pale gold wash.
 * – Outline-light: for dark surfaces — ivory border, ivory text.
 *
 * NO flat white boxes. NO grey fills. Every button belongs to the palette.
 */

const variants: Record<ButtonVariant, string> = {
  primary: [
    'relative overflow-hidden group',
    'border border-ink text-ivory',
  ].join(' '),

  secondary: [
    'relative overflow-hidden group',
    'border text-graphite',
  ].join(' '),

  ghost: [
    'bg-transparent border border-transparent',
    'text-stone hover:text-ink hover:border-linen',
  ].join(' '),

  gold: [
    'relative overflow-hidden group',
    'border bg-transparent',
  ].join(' '),

  'outline-light': [
    'relative overflow-hidden group',
    'bg-transparent border',
  ].join(' '),
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-6 text-[9px] tracking-[0.22em] gap-2',
  md: 'h-11 px-8 text-[10px] tracking-[0.25em] gap-2.5',
  lg: 'h-13 px-10 text-[10px] tracking-[0.28em] gap-3',
  xl: 'h-16 px-14 text-[10px] tracking-[0.3em] gap-3',
}

// Inline style overrides per variant
const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  // Tiffany deep fill — like the inside of a Tiffany box, ivory text
  primary:       { backgroundColor: 'var(--color-tiffany-dark)', borderColor: 'var(--color-tiffany-dark)', color: 'var(--color-ivory)' },
  // Transparent with Tiffany hairline border
  secondary:     { backgroundColor: 'transparent', borderColor: 'var(--color-tiffany-dark)', color: 'var(--color-tiffany-dark)' },
  ghost:         {},
  // Gold for premium/manifesto moments
  gold:          { borderColor: 'var(--color-gold-muted)', color: 'var(--color-gold-muted)' },
  // For use on dark photo backgrounds
  'outline-light': { borderColor: 'rgba(250,247,242,0.35)', color: 'rgba(250,247,242,0.9)' },
}

const hoverFill: Record<ButtonVariant, string> = {
  primary:        'rgba(255,255,255,0.08)',
  secondary:      'var(--color-tiffany-dark)',
  ghost:          'transparent',
  gold:           'rgba(184,151,58,0.08)',
  'outline-light':'rgba(250,247,242,0.08)',
}

const hoverTextStyle: Record<ButtonVariant, React.CSSProperties> = {
  primary:        {},
  secondary:      { color: 'var(--color-ivory)' },
  ghost:          {},
  gold:           {},
  'outline-light':{},
}

export const PatineButton = forwardRef<HTMLButtonElement, PatineButtonProps>(
  ({ variant = 'primary', size = 'md', loading, icon, iconRight, children, className, disabled, style, ...props }, ref) => {
    const isHoverInvert = variant === 'secondary'

    return (
      <motion.button
        ref={ref}
        whileHover={{ y: disabled || loading ? 0 : -1 }}
        whileTap={{ scale: disabled || loading ? 1 : 0.985 }}
        transition={{ duration: 0.2 }}
        className={cn(
          'inline-flex items-center justify-center font-body uppercase',
          'transition-colors duration-300 cursor-pointer select-none',
          'disabled:opacity-40 disabled:cursor-not-allowed',
          'focus-visible:outline-none',
          variants[variant],
          sizes[size],
          className
        )}
        style={{ ...variantStyles[variant], ...style }}
        disabled={disabled || loading}
        onMouseEnter={e => {
          if (disabled || loading) return
          const btn = e.currentTarget as HTMLButtonElement
          const fill = btn.querySelector('[data-hover-fill]') as HTMLElement | null
          if (fill) fill.style.transform = 'translateX(0)'
          if (isHoverInvert) {
            Object.assign(btn.style, hoverTextStyle[variant])
          }
        }}
        onMouseLeave={e => {
          if (disabled || loading) return
          const btn = e.currentTarget as HTMLButtonElement
          const fill = btn.querySelector('[data-hover-fill]') as HTMLElement | null
          if (fill) fill.style.transform = 'translateX(-100%)'
          if (isHoverInvert) {
            Object.assign(btn.style, variantStyles[variant])
          }
        }}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {/* Hover fill slide-in — only for variants that use it */}
        {(variant === 'primary' || variant === 'secondary' || variant === 'gold' || variant === 'outline-light') && (
          <span
            data-hover-fill
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: hoverFill[variant],
              transform: 'translateX(-100%)',
              transition: 'transform 0.45s cubic-bezier(0.16,1,0.3,1)',
            }}
          />
        )}

        {loading ? (
          <span className="relative z-10"><LoadingDots /></span>
        ) : (
          <span className="relative z-10 inline-flex items-center gap-[inherit]">
            {icon && <span className="shrink-0">{icon}</span>}
            {children}
            {iconRight && <span className="shrink-0">{iconRight}</span>}
          </span>
        )}
      </motion.button>
    )
  }
)
PatineButton.displayName = 'PatineButton'

function LoadingDots() {
  return (
    <span className="flex gap-1.5 items-center">
      {[0, 1, 2].map(i => (
        <motion.span
          key={i}
          className="w-1 h-1 rounded-full bg-current"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  )
}
