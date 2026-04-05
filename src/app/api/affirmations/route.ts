import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText, PATINE_VOICE_SYSTEM } from '@/lib/claude/client'
import { buildDailyAffirmationPrompt } from '@/lib/claude/prompts'
import type { Profile } from '@/types'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ affirmation: 'Your style is your story. Own it.' })

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!profile) return NextResponse.json({ affirmation: 'Your style is your story. Own it.' })

    const prompt = buildDailyAffirmationPrompt(profile as Profile)
    const affirmation = await generateText(prompt, PATINE_VOICE_SYSTEM)

    return NextResponse.json({ affirmation })
  } catch (error) {
    console.error('Affirmation error:', error)
    return NextResponse.json({ affirmation: 'Your style is your story. Own it.' })
  }
}
