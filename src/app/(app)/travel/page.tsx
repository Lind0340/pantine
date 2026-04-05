'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PatineButton } from '@/components/ui/PatineButton'
import { cn } from '@/lib/utils'
import type { TravelPlan } from '@/types'

const TRIP_TYPES = [
  { value: 'city',     label: 'City Explorer',    icon: '◈' },
  { value: 'beach',    label: 'Beach & Sun',       icon: '◎' },
  { value: 'business', label: 'Business Travel',   icon: '◆' },
  { value: 'wedding',  label: 'Wedding / Formal',  icon: '◇' },
  { value: 'ski',      label: 'Mountain / Ski',    icon: '▲' },
  { value: 'casual',   label: 'Weekend Getaway',   icon: '○' },
]

type PlanState = 'form' | 'weather' | 'generating' | 'result'

export default function TravelPage() {
  const [planState, setPlanState] = useState<PlanState>('form')
  const [destination, setDestination] = useState('')
  const [country, setCountry] = useState('')
  const [departure, setDeparture] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [tripTypes, setTripTypes] = useState<string[]>([])
  const [vibe, setVibe] = useState('')
  const [weatherData, setWeatherData] = useState<Record<string, unknown> | null>(null)
  const [plan, setPlan] = useState<Partial<TravelPlan> | null>(null)
  const [error, setError] = useState('')

  const toggleType = (v: string) => setTripTypes(prev => prev.includes(v) ? prev.filter(x => x !== v) : [...prev, v])

  const fetchWeather = async () => {
    if (!destination || !departure) return
    setError('')
    setPlanState('weather')
    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(destination)}&country=${encodeURIComponent(country)}`)
      const json = await res.json()
      setWeatherData(json)
    } catch { setWeatherData(null) }
  }

  const generateCapsule = async () => {
    setPlanState('generating')
    try {
      const res = await fetch('/api/travel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination_city: destination, destination_country: country, departure_date: departure, return_date: returnDate, trip_type: tripTypes, vibe, weather: weatherData }),
      })
      const json = await res.json()
      setPlan(json)
      setPlanState('result')
    } catch {
      setError('Could not generate capsule. Please try again.')
      setPlanState('weather')
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="pb-10 border-b border-linen mb-12">
        <p className="text-label-sm text-silver mb-3 tracking-[0.3em]">Capsule planning</p>
        <h1 className="font-display font-light text-ink leading-none" style={{ fontSize: 'clamp(36px, 6vw, 64px)' }}>
          Travel
        </h1>
        <p className="text-body-md text-stone mt-3 max-w-md">
          Pack with intention. Your AI stylist builds a complete capsule from what you already own.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {planState === 'form' && (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="max-w-2xl space-y-12">

            <div className="grid sm:grid-cols-2 gap-8">
              <div>
                <label className="luxury-input-label">Destination city</label>
                <input value={destination} onChange={e => setDestination(e.target.value)} placeholder="Paris" className="luxury-input" />
              </div>
              <div>
                <label className="luxury-input-label">Country</label>
                <input value={country} onChange={e => setCountry(e.target.value)} placeholder="France" className="luxury-input" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-8">
              <div>
                <label className="luxury-input-label">Departure</label>
                <input type="date" value={departure} onChange={e => setDeparture(e.target.value)} className="luxury-input" />
              </div>
              <div>
                <label className="luxury-input-label">Return</label>
                <input type="date" value={returnDate} onChange={e => setReturnDate(e.target.value)} className="luxury-input" />
              </div>
            </div>

            <div className="space-y-4">
              <label className="luxury-input-label">Trip type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {TRIP_TYPES.map(t => (
                  <button key={t.value} onClick={() => toggleType(t.value)}
                    className={cn(
                      'flex items-center gap-3 px-5 py-4 border text-left transition-all duration-200',
                      tripTypes.includes(t.value) ? 'border-ink bg-ink text-ivory' : 'border-linen hover:border-smoke bg-warm-white'
                    )}>
                    <span className={cn('text-[14px]', tripTypes.includes(t.value) ? 'text-tiffany-dark' : 'text-stone')}>{t.icon}</span>
                    <span className={cn('text-[10px] tracking-[0.15em] uppercase font-body', tripTypes.includes(t.value) ? 'text-ivory' : 'text-ink')}>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="luxury-input-label">The vibe of this trip</label>
              <textarea value={vibe} onChange={e => setVibe(e.target.value)} placeholder="e.g. romantic anniversary trip with dinners and gallery visits..." rows={2} className="luxury-textarea w-full" />
            </div>

            {error && <p className="text-[12px] text-red-500">{error}</p>}

            <PatineButton onClick={fetchWeather} disabled={!destination || !departure} size="lg">
              Check weather & continue
            </PatineButton>
          </motion.div>
        )}

        {planState === 'weather' && (
          <motion.div key="weather" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="max-w-2xl space-y-10">

            {/* Weather card */}
            {weatherData && (
              <div className="p-8 space-y-4" style={{ backgroundColor: 'var(--color-charcoal)', color: 'var(--color-ivory)', border: `1px solid rgba(74,173,166,0.3)` }}>
                <p className="text-label-sm tracking-[0.3em]" style={{ color: 'var(--color-gold-pale)' }}>Weather forecast</p>
                <p className="font-display italic text-[28px] font-light">{destination}, {country}</p>
                <div className="grid grid-cols-2 gap-6 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <div>
                    <p className="text-[9px] tracking-[0.25em] uppercase mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Condition</p>
                    <p className="text-body-md capitalize">{(weatherData.condition as string) || 'Variable'}</p>
                  </div>
                  <div>
                    <p className="text-[9px] tracking-[0.25em] uppercase mb-1" style={{ color: 'rgba(255,255,255,0.4)' }}>Temperature</p>
                    <p className="text-body-md">{weatherData.temp_f ? `${weatherData.temp_f}°F` : '—'}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <p className="font-display italic text-[20px] text-ink">
                {departure && returnDate
                  ? `${Math.ceil((new Date(returnDate).getTime() - new Date(departure).getTime()) / 86400000)} nights in ${destination}.`
                  : `Your trip to ${destination}.`}
              </p>
              <p className="text-body-sm text-stone">Ready to build your capsule wardrobe?</p>
            </div>

            {error && <p className="text-[12px] text-red-500">{error}</p>}

            <div className="flex gap-4 items-center">
              <PatineButton onClick={generateCapsule} size="lg">Generate my capsule</PatineButton>
              <button onClick={() => setPlanState('form')} className="text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em]">← Edit trip</button>
            </div>
          </motion.div>
        )}

        {planState === 'generating' && (
          <motion.div key="generating" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="py-24 flex flex-col items-center gap-10 text-center">
            <div className="space-y-3">
              {[0, 1, 2].map(i => (
                <motion.div key={i} className="h-px bg-tiffany-deep"
                  style={{ width: `${120 + i * 60}px` }}
                  animate={{ opacity: [0.2, 0.6, 0.2] }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.3 }} />
              ))}
            </div>
            <div className="space-y-3">
              <p className="font-display italic text-[28px] text-ink font-light">Building your capsule...</p>
              <p className="text-body-sm text-stone">Analyzing your wardrobe for {destination}.</p>
            </div>
          </motion.div>
        )}

        {planState === 'result' && plan && (
          <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-12">

            {/* Hero */}
            <div className="p-10 border border-linen" style={{ backgroundColor: 'var(--color-charcoal)', color: 'var(--color-ivory)' }}>
              <p className="text-label-sm mb-4 tracking-[0.3em]" style={{ color: 'var(--color-gold-pale)' }}>Your capsule</p>
              <h2 className="font-display italic text-[36px] font-light">
                {destination}, {country}
              </h2>
            </div>

            {/* Packing list */}
            {plan.packing_list && (
              <div className="space-y-4">
                <h3 className="font-display text-[22px] text-ink italic">What to pack</h3>
                <div className="grid md:grid-cols-2 gap-px bg-linen">
                  {Object.entries(plan.packing_list as unknown as Record<string, string[]>).map(([category, items]) => (
                    <div key={category} className="bg-warm-white p-6 space-y-3">
                      <p className="text-label-sm text-tiffany-dark tracking-[0.25em]">{category}</p>
                      <ul className="space-y-1.5">
                        {(items as string[]).map((item, i) => (
                          <li key={i} className="flex items-start gap-3 text-body-sm text-graphite">
                            <span className="text-tiffany-deep mt-0.5">—</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Gaps */}
            {plan.missing_items && Array.isArray(plan.missing_items) && (plan.missing_items as unknown as string[]).length > 0 && (
              <div className="space-y-4">
                <h3 className="font-display text-[22px] text-ink italic">Pieces worth considering</h3>
                <div className="p-8" style={{ border: '1px solid var(--color-tiffany-pale)', backgroundColor: 'var(--color-tiffany-whisper)' }}>
                  <p className="text-label-sm text-tiffany-dark mb-6 tracking-[0.25em]">Investment opportunities</p>
                  <ul className="space-y-4">
                    {(plan.missing_items as unknown as string[]).map((item: string, i: number) => (
                      <li key={i} className="flex gap-4 text-body-md text-graphite">
                        <span className="text-tiffany-dark shrink-0 mt-0.5 font-display">{String(i + 1).padStart(2, '0')}</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <PatineButton onClick={() => { setPlanState('form'); setPlan(null) }} variant="secondary" size="md">
                Plan another trip
              </PatineButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
