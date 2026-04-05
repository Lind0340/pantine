import { NextResponse } from 'next/server'
import { generateJSON } from '@/lib/claude/client'
import { buildColorPalettePrompt } from '@/lib/claude/prompts'

export async function POST(request: Request) {
  try {
    const { name, skin_tone, undertone, hair_color, eye_color } = await request.json()

    const prompt = buildColorPalettePrompt(name, skin_tone, undertone, hair_color, eye_color)
    const result = await generateJSON<{
      power_palette: string[]
      caution_palette: string[]
      palette_narrative: string
      caution_narrative: string
    }>(prompt)

    return NextResponse.json({
      power: result.power_palette,
      caution: result.caution_palette,
      narrative: result.palette_narrative,
      caution_narrative: result.caution_narrative,
    })
  } catch (error) {
    console.error('Color palette error:', error)
    return NextResponse.json({
      power: ['#8B4513', '#2F4F4F', '#4B0082', '#006400', '#8B0000', '#D2691E', '#191970', '#556B2F'],
      caution: ['#F5F5F5', '#C0C0C0', '#FFFF00'],
      narrative: 'Your coloring creates a beautiful warmth that pairs well with rich earth tones and deep jewel colors.',
      caution_narrative: 'Very stark cool tones can fight your warmth — but soft and warm neutrals look extraordinary on you.',
    })
  }
}
