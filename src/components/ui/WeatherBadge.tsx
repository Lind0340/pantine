import { cn } from '@/lib/utils'
import { getWeatherIcon } from '@/lib/weather/client'
import type { WeatherContext } from '@/types'

interface WeatherBadgeProps {
  weather: WeatherContext
  unit?: 'f' | 'c'
  className?: string
  dark?: boolean
}

export function WeatherBadge({ weather, unit = 'f', className, dark }: WeatherBadgeProps) {
  const temp = unit === 'f' ? `${weather.temp_f}°` : `${weather.temp_c}°`
  const icon = getWeatherIcon(weather.icon)

  return (
    <div className={cn(
      'inline-flex items-center gap-2 px-4 py-1.5',
      'border text-[10px] tracking-[0.2em] uppercase font-body',
        dark
        ? 'border-ivory/20 text-ivory/80'
        : 'border-linen text-graphite',
      className
    )}>
      <span className="text-sm">{icon}</span>
      <span>{weather.location}</span>
      <span className={dark ? 'text-ivory/40' : 'text-stone'}>·</span>
      <span>{temp}</span>
    </div>
  )
}
