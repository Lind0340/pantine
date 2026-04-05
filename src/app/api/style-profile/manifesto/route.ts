import { NextResponse } from 'next/server'
import { generateText, PATINE_VOICE_SYSTEM } from '@/lib/claude/client'
import { buildStyleManifestoPrompt } from '@/lib/claude/prompts'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      name,
      skin_tone,
      undertone,
      hair_color,
      style_vibes,
      style_goals,
      style_archetype,
      power_palette,
    } = body

    const prompt = buildStyleManifestoPrompt(
      name || 'You',
      skin_tone || 'warm',
      undertone || 'warm',
      hair_color || 'dark',
      style_vibes || [],
      style_goals || '',
      style_archetype || 'Quiet Elegance',
      power_palette || []
    )

    const manifesto = await generateText(prompt, PATINE_VOICE_SYSTEM)
    return NextResponse.json({ manifesto })
  } catch (error) {
    console.error('Manifesto generation error:', error)
    return NextResponse.json({
      manifesto: `You have something that most people spend decades trying to develop — a clear, quiet sense of who you are and how you want to present yourself to the world. We're going to build a wardrobe that works as hard as you do, looks extraordinary doing it, and gets better every season. This is not about following trends. This is about deepening your style — the way a fine leather bag develops its patine. Welcome to Patiné.`,
    })
  }
}
