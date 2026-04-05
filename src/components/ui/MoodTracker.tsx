'use client'

import { cn } from '@/lib/utils'

interface MoodTrackerProps {
  value: number | null
  onChange?: (value: number) => void
  label?: string
  className?: string
}

export function MoodTracker({ value, onChange, label, className }: MoodTrackerProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <p className="text-xs font-body font-medium text-patine-warm-gray uppercase tracking-wider">{label}</p>
      )}
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onChange?.(level)}
            className={cn(
              'w-8 h-8 rounded-full border-2 transition-all duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-patine-blue-400',
              value !== null && level <= (value ?? 0)
                ? 'bg-patine-blue-600 border-patine-blue-600'
                : 'bg-transparent border-patine-stone hover:border-patine-blue-200',
              onChange && 'cursor-pointer hover:scale-110'
            )}
            aria-label={`Mood level ${level}`}
            aria-pressed={value === level}
          />
        ))}
      </div>
    </div>
  )
}
