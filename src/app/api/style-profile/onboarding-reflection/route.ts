import { NextResponse } from 'next/server'
import { generateText, PATINE_VOICE_SYSTEM } from '@/lib/claude/client'
import { buildOnboardingReflectionPrompt } from '@/lib/claude/prompts'

export async function POST(request: Request) {
  try {
    const { name, style_goals } = await request.json()
    if (!name) return NextResponse.json({ reflection: '' })

    const prompt = buildOnboardingReflectionPrompt(name, style_goals || '')
    const reflection = await generateText(prompt, PATINE_VOICE_SYSTEM)

    return NextResponse.json({ reflection })
  } catch (error) {
    console.error('Onboarding reflection error:', error)
    return NextResponse.json({ reflection: '' })
  }
}
