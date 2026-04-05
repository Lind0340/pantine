import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateJSON } from '@/lib/claude/client'
import { buildOutfitGenerationPrompt } from '@/lib/claude/prompts'
import { getCurrentWeather } from '@/lib/weather/client'
import type { Profile, WardrobeItem, OutfitGenerationResult } from '@/types'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data, error } = await supabase
      .from('outfits')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ outfits: data })
  } catch (error) {
    console.error('Outfits fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch outfits' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const { generate, occasion } = body

    if (generate) {
      const [profileResult, wardrobeResult, recentOutfitsResult] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('wardrobe_items').select('*').eq('user_id', user.id),
        supabase.from('outfits').select('item_ids, worn_date').eq('user_id', user.id).order('worn_date', { ascending: false }).limit(5),
      ])

      const profile = profileResult.data as Profile
      const wardrobe = wardrobeResult.data as WardrobeItem[]
      if (!profile || !wardrobe?.length) {
        return NextResponse.json({ error: 'Profile or wardrobe not found' }, { status: 400 })
      }

      let weather = null
      if (profile.home_city) {
        try {
          weather = await getCurrentWeather(profile.home_city, profile.home_country || undefined)
        } catch { /* Weather optional */ }
      }

      const recentItemIds = (recentOutfitsResult.data || [])
        .flatMap(o => o.item_ids || [])
        .slice(0, 15)

      const prompt = buildOutfitGenerationPrompt(profile, wardrobe, weather, recentItemIds, occasion)
      const result = await generateJSON<OutfitGenerationResult>(prompt)

      const { data: outfit, error } = await supabase
        .from('outfits')
        .insert({
          user_id: user.id,
          name: result.outfit_name,
          item_ids: result.item_ids,
          ai_rationale: result.rationale,
          ai_style_note: result.style_tip,
          ai_confidence_note: result.confidence_note,
          weather_context: weather,
          occasion,
          source: 'ai_generated',
        })
        .select()
        .single()

      if (error) throw error
      return NextResponse.json({ outfit })
    }

    const { data, error } = await supabase
      .from('outfits')
      .insert({ ...body, user_id: user.id })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ outfit: data })
  } catch (error) {
    console.error('Outfit generation error:', error)
    return NextResponse.json({ error: 'Failed to generate outfit' }, { status: 500 })
  }
}
