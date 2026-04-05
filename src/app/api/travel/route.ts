import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateJSON } from '@/lib/claude/client'
import { buildTravelCapsulePrompt } from '@/lib/claude/prompts'
import { getWeatherForecast } from '@/lib/weather/client'
import type { Profile, WardrobeItem } from '@/types'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data, error } = await supabase
      .from('travel_plans')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    return NextResponse.json({ plans: data })
  } catch (error) {
    console.error('Travel plans fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch travel plans' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const {
      destination_city,
      destination_country,
      departure_date,
      return_date,
      trip_type,
      trip_vibe,
    } = body

    const [profileResult, wardrobeResult] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('wardrobe_items').select('*').eq('user_id', user.id),
    ])

    const profile = profileResult.data as Profile
    const wardrobe = wardrobeResult.data as WardrobeItem[]

    let weatherForecast = null
    let weatherSummary = `Travel to ${destination_city}, ${destination_country}`
    try {
      weatherForecast = await getWeatherForecast(destination_city, destination_country)
      weatherSummary = weatherForecast.summary
    } catch { /* Weather optional */ }

    const departure = new Date(departure_date)
    const returnDate = new Date(return_date)
    const nights = Math.ceil((returnDate.getTime() - departure.getTime()) / (1000 * 60 * 60 * 24))

    const prompt = buildTravelCapsulePrompt(
      profile,
      wardrobe || [],
      destination_city,
      destination_country,
      nights,
      trip_type || [],
      trip_vibe || '',
      weatherSummary
    )

    const capsule = await generateJSON<{
      items_to_pack: string[]
      daily_outfits: Array<{ day: number; occasion: string; item_ids: string[]; outfit_name: string; note: string }>
      packing_list: { categories: Array<{ name: string; items: string[] }>; total_items: number; outfit_count: number }
      gaps_analysis: Array<{ name: string; description: string; why_needed: string; investment_note: string; category: string }>
      capsule_stats: { total_pieces: number; total_outfits: number; versatility_score: string }
    }>(prompt)

    const { data: plan, error } = await supabase
      .from('travel_plans')
      .insert({
        user_id: user.id,
        destination_city,
        destination_country,
        departure_date,
        return_date,
        trip_type,
        trip_vibe,
        item_ids: capsule.items_to_pack,
        packing_list: capsule.packing_list,
        missing_items: capsule.gaps_analysis,
        weather_forecast: weatherForecast,
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ plan, capsule })
  } catch (error) {
    console.error('Travel plan creation error:', error)
    return NextResponse.json({ error: 'Failed to create travel plan' }, { status: 500 })
  }
}
