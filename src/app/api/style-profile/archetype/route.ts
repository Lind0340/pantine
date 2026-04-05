import { NextResponse } from 'next/server'
import { generateJSON } from '@/lib/claude/client'
import { buildStyleArchetypePrompt } from '@/lib/claude/prompts'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, style_vibes, style_goals, style_avoid, occasions, budget_tier } = body

    const prompt = buildStyleArchetypePrompt(name, style_vibes, style_goals, style_avoid, occasions, budget_tier)
    const result = await generateJSON<{ style_archetype: string; archetype_description: string }>(prompt)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Archetype generation error:', error)
    return NextResponse.json({
      style_archetype: 'Quiet Elegance',
      archetype_description: 'You have a clear, confident sense of who you are. Your wardrobe tells a story of quality, intention, and timeless taste.',
    })
  }
}
