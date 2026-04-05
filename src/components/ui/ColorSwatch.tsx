'use client'

import { cn } from '@/lib/utils'

interface ColorSwatchProps {
  color: string
  label?: string
  size?: 'sm' | 'md' | 'lg'
  selected?: boolean
  onClick?: () => void
  className?: string
}

const sizes = {
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
}

export function ColorSwatch({ color, label, size = 'md', selected, onClick, className }: ColorSwatchProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={cn(
        'rounded-full transition-all duration-150 focus-visible:outline-none',
        'focus-visible:ring-2 focus-visible:ring-patine-blue-400 focus-visible:ring-offset-2',
        sizes[size],
        selected && 'ring-2 ring-patine-gold-400 ring-offset-2',
        onClick && 'cursor-pointer hover:scale-110',
        !onClick && 'cursor-default',
        className
      )}
      style={{ backgroundColor: color }}
      aria-pressed={selected}
      aria-label={label}
    />
  )
}

interface ColorPaletteProps {
  colors: string[]
  labels?: string[]
  size?: 'sm' | 'md' | 'lg'
  selectedIndex?: number
  onSelect?: (index: number) => void
  className?: string
}

export function ColorPalette({ colors, labels, size = 'md', selectedIndex, onSelect, className }: ColorPaletteProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {colors.map((color, i) => (
        <ColorSwatch
          key={i}
          color={color}
          label={labels?.[i]}
          size={size}
          selected={selectedIndex === i}
          onClick={onSelect ? () => onSelect(i) : undefined}
        />
      ))}
    </div>
  )
}
