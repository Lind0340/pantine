'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useAppStore } from '@/store'
import { PatineButton } from '@/components/ui/PatineButton'
import type { Profile } from '@/types'

const SECTION_LABELS = ['Profile', 'Style', 'Preferences', 'Privacy']

export default function SettingsPage() {
  const router = useRouter()
  const { profile, setProfile } = useAppStore()
  const [activeSection, setActiveSection] = useState('Profile')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState<Partial<Profile>>({})
  const supabase = createClient()

  useEffect(() => {
    if (profile) setForm(profile)
    else loadProfile()
  }, [profile])

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/welcome'); return }
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (data) { setProfile(data as Profile); setForm(data) }
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from('profiles').update({ ...form, updated_at: new Date().toISOString() }).eq('id', user.id)
      setProfile(form as Profile)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) { console.error(err) }
    finally { setSaving(false) }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/welcome')
  }

  const f = (key: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

  return (
    <div>
      {/* Header */}
      <div className="pb-10 border-b border-linen mb-0">
        <p className="text-label-sm text-silver mb-3 tracking-[0.3em]">Your account</p>
        <h1 className="font-display font-light text-ink leading-none" style={{ fontSize: 'clamp(36px, 6vw, 64px)' }}>
          Settings
        </h1>
      </div>

      <div className="flex gap-0">
        {/* Section nav */}
        <div className="w-48 shrink-0 border-r border-linen py-10 pr-8 space-y-1 hidden md:block">
          {SECTION_LABELS.map(s => (
            <button key={s} onClick={() => setActiveSection(s)}
              className={`w-full text-left flex items-center gap-3 py-2.5 group transition-colors duration-200 ${activeSection === s ? '' : ''}`}>
              <span className={`font-display text-[11px] tracking-[0.1em] ${activeSection === s ? 'text-tiffany-dark' : 'text-stone group-hover:text-graphite'}`}>
                {SECTION_LABELS.indexOf(s) + 1 < 10 ? `0${SECTION_LABELS.indexOf(s) + 1}` : SECTION_LABELS.indexOf(s) + 1}
              </span>
              <span className={`text-[11px] tracking-[0.2em] uppercase font-body ${activeSection === s ? 'text-ink' : 'text-silver group-hover:text-smoke'}`}>
                {s}
              </span>
            </button>
          ))}
        </div>

        {/* Mobile section nav */}
        <div className="md:hidden flex gap-2 overflow-x-auto py-6 pr-0 mb-2">
          {SECTION_LABELS.map(s => (
            <button key={s} onClick={() => setActiveSection(s)}
              className={`luxury-chip whitespace-nowrap ${activeSection === s ? 'active' : ''}`}>{s}</button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 py-10 md:pl-12 max-w-xl">
          {activeSection === 'Profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
              <h2 className="font-display italic text-[24px] text-ink">Your profile</h2>

              <div className="grid sm:grid-cols-2 gap-8">
                {[
                  { label: 'First name', key: 'name' as keyof Profile, placeholder: 'Your name' },
                  { label: 'Email', key: 'email' as keyof Profile, placeholder: 'your@email.com', type: 'email' },
                  { label: 'Home city', key: 'home_city' as keyof Profile, placeholder: 'New York' },
                  { label: 'Country', key: 'home_country' as keyof Profile, placeholder: 'United States' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="luxury-input-label">{field.label}</label>
                    <input type={field.type || 'text'} value={(form[field.key] as string) || ''} onChange={f(field.key)} placeholder={field.placeholder} className="luxury-input" />
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <label className="luxury-input-label">Temperature unit</label>
                <div className="flex gap-2 mt-2">
                  {[['fahrenheit', '°F'], ['celsius', '°C']].map(([val, label]) => (
                    <button key={val} onClick={() => setForm(p => ({ ...p, temperature_unit: val as 'fahrenheit' | 'celsius' }))}
                      className={`luxury-chip ${form.temperature_unit === val ? 'active' : ''}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeSection === 'Style' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
              <h2 className="font-display italic text-[24px] text-ink">Style preferences</h2>

              <div className="grid sm:grid-cols-2 gap-8">
                {[
                  { label: 'Top size', key: 'top_size' as keyof Profile, placeholder: 'M' },
                  { label: 'Bottom size', key: 'bottom_size' as keyof Profile, placeholder: '32' },
                  { label: 'Shoe size', key: 'shoe_size' as keyof Profile, placeholder: '10' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="luxury-input-label">{field.label}</label>
                    <input value={(form[field.key] as string) || ''} onChange={f(field.key)} placeholder={field.placeholder} className="luxury-input" />
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <label className="luxury-input-label">Style goals</label>
                <textarea value={(form.style_goals as string) || ''} onChange={e => setForm(p => ({ ...p, style_goals: e.target.value }))}
                  placeholder="What you want to feel when you dress..." rows={3} className="luxury-textarea w-full" />
              </div>
            </motion.div>
          )}

          {activeSection === 'Preferences' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
              <h2 className="font-display italic text-[24px] text-ink">App preferences</h2>
              <p className="text-body-md text-stone">Notification and display preferences coming soon.</p>
            </motion.div>
          )}

          {activeSection === 'Privacy' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
              <h2 className="font-display italic text-[24px] text-ink">Privacy & account</h2>

              <div className="p-8 space-y-3" style={{ border: '1px solid var(--color-tiffany-pale)', backgroundColor: 'var(--color-tiffany-whisper)' }}>
                <p className="text-label-sm text-tiffany-dark tracking-[0.25em]">Your data is yours</p>
                <p className="text-body-md text-stone italic font-display">
                  &ldquo;Your measurements, style profile, and wardrobe data are stored securely and never shared or sold.
                  Patiné exists only to serve you.&rdquo;
                </p>
              </div>

              <div className="space-y-4 pt-4">
                <div className="gold-rule-solid opacity-20" />
                <button onClick={handleSignOut}
                  className="text-[10px] tracking-[0.25em] uppercase text-silver hover:text-red-400 transition-colors font-body">
                  Sign out
                </button>
              </div>
            </motion.div>
          )}

          {/* Save button — shown on editable sections */}
          {(activeSection === 'Profile' || activeSection === 'Style') && (
            <div className="mt-12 pt-8 border-t border-linen flex items-center gap-6">
              <PatineButton onClick={saveProfile} loading={saving} size="md">
                {saved ? '✓  Saved' : 'Save changes'}
              </PatineButton>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
