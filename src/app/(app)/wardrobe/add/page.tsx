'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { PatineButton } from '@/components/ui/PatineButton'
import { cn } from '@/lib/utils'
import type { WardrobeItem, WardrobeCategory } from '@/types'

type UploadState = 'idle' | 'uploading' | 'detecting' | 'review' | 'saving' | 'done'

export default function AddWardrobePage() {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<UploadState>('idle')
  const [preview, setPreview] = useState<string>('')
  const [detected, setDetected] = useState<Partial<WardrobeItem>[]>([])
  const [error, setError] = useState('')
  const supabase = createClient()

  const handleFile = async (file: File) => {
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    setState('uploading')

    const formData = new FormData()
    formData.append('image', file)

    try {
      setState('detecting')
      const res = await fetch('/api/detect', { method: 'POST', body: formData })
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setDetected(json.items || [])
      setState('review')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze image')
      setState('idle')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file?.type.startsWith('image/')) handleFile(file)
  }

  const saveItems = async () => {
    setState('saving')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      for (const item of detected) {
        await supabase.from('wardrobe_items').insert({
          ...item,
          user_id: user.id,
          ai_detected: true,
          created_at: new Date().toISOString(),
        })
      }
      setState('done')
      setTimeout(() => router.push('/wardrobe'), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save items')
      setState('review')
    }
  }

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="pb-10 border-b border-linen mb-12">
        <button onClick={() => router.back()} className="text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em] mb-8 block">← Back</button>
        <p className="text-label-sm text-tiffany-dark mb-3 tracking-[0.3em]">Add to your collection</p>
        <h1 className="font-display font-light text-ink" style={{ fontSize: 'clamp(32px, 5vw, 52px)' }}>
          Add a <em>piece</em>
        </h1>
        <p className="text-body-md text-stone mt-3 max-w-md">
          Upload a photo and Claude Vision will identify your garments, detect colors, and build your style profile automatically.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {state === 'idle' && (
          <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
              className="border border-dashed border-linen bg-surface-3 cursor-pointer hover:border-tiffany-dark hover:bg-tiffany-whisper transition-all duration-300 p-20 flex flex-col items-center gap-6 text-center"
            >
              <div className="w-12 h-12 border border-linen flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 3v14M3 10l7-7 7 7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-silver" />
                </svg>
              </div>
              <div className="space-y-2">
                <p className="font-display italic text-[24px] text-ink font-light">Drop your photo here</p>
                <p className="text-body-sm text-stone">Or click to browse · JPG, PNG, HEIC</p>
              </div>
              <div className="gold-rule-short opacity-40" />
              <p className="text-label-sm text-silver tracking-[0.25em]">Works with outfit photos or flat lays</p>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
            {error && <p className="mt-4 text-[12px] text-red-500 font-body">{error}</p>}
          </motion.div>
        )}

        {(state === 'uploading' || state === 'detecting') && (
          <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-10 py-16">
            {preview && (
              <div className="w-48 h-64 relative border border-linen overflow-hidden">
                <Image src={preview} alt="Upload preview" fill className="object-cover" sizes="192px" />
              </div>
            )}
            <div className="text-center space-y-4">
              <div className="flex gap-2 justify-center">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-tiffany"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />
                ))}
              </div>
              <p className="font-display italic text-[20px] text-ink font-light">
                {state === 'uploading' ? 'Preparing image...' : 'Analyzing your pieces...'}
              </p>
              <p className="text-body-sm text-stone">
                {state === 'detecting' && 'Claude Vision is identifying garments, colors, and style details.'}
              </p>
            </div>
          </motion.div>
        )}

        {state === 'review' && (
          <motion.div key="review" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="space-y-10">
            <div className="flex items-start gap-8">
              {preview && (
                <div className="w-40 h-52 shrink-0 relative border border-linen overflow-hidden">
                  <Image src={preview} alt="Upload" fill className="object-cover" sizes="160px" />
                </div>
              )}
              <div className="flex-1">
                <p className="text-label-sm text-tiffany-dark mb-3 tracking-[0.3em]">Detected {detected.length} piece{detected.length !== 1 ? 's' : ''}</p>
                <p className="font-display italic text-[24px] text-ink font-light">Review your pieces</p>
                <p className="text-body-sm text-stone mt-2">Edit any details, then save to your wardrobe.</p>
              </div>
            </div>

            <div className="space-y-px bg-linen">
              {detected.map((item, i) => (
                <DetectedItemRow key={i} item={item} onChange={updated => {
                  const copy = [...detected]; copy[i] = updated; setDetected(copy)
                }} onRemove={() => setDetected(detected.filter((_, j) => j !== i))} />
              ))}
            </div>

            <div className="flex gap-4 items-center">
              <PatineButton onClick={saveItems} size="lg">
                Save {detected.length} piece{detected.length !== 1 ? 's' : ''} to wardrobe
              </PatineButton>
              <button onClick={() => { setState('idle'); setDetected([]); setPreview('') }}
                className="text-label-sm text-silver hover:text-ink transition-colors tracking-[0.25em]">
                Try again
              </button>
            </div>
          </motion.div>
        )}

        {state === 'done' && (
          <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="py-16 flex flex-col items-center gap-8 text-center">
            <div className="gold-rule-short opacity-60" />
            <p className="font-display italic text-[32px] text-ink font-light">Added to your wardrobe.</p>
            <p className="text-body-md text-stone">Building your style intelligence now...</p>
            <div className="gold-rule-short opacity-60" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function DetectedItemRow({ item, onChange, onRemove }: {
  item: Partial<WardrobeItem>; onChange: (i: Partial<WardrobeItem>) => void; onRemove: () => void
}) {
  return (
    <div className="bg-warm-white p-6 grid md:grid-cols-3 gap-4 items-start">
      <div>
        <label className="luxury-input-label">Name</label>
        <input value={item.name || ''} onChange={e => onChange({ ...item, name: e.target.value })}
          className="luxury-input text-sm" />
      </div>
      <div>
        <label className="luxury-input-label">Category</label>
        <select value={item.category || ''} onChange={e => onChange({ ...item, category: e.target.value as WardrobeCategory })}
          className="w-full pb-3 border-b border-linen text-sm bg-transparent outline-none text-ink font-body">
          {(['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories', 'bags', 'jewelry'] as WardrobeCategory[]).map(c => (
            <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="luxury-input-label">Brand (optional)</label>
          <input value={item.brand || ''} onChange={e => onChange({ ...item, brand: e.target.value })}
            className="luxury-input text-sm" />
        </div>
        <button onClick={onRemove} className="pb-3 text-[9px] tracking-[0.2em] uppercase text-silver hover:text-red-400 transition-colors shrink-0">
          Remove
        </button>
      </div>
    </div>
  )
}
