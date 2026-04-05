import { NextResponse } from 'next/server'
import { analyzeImage } from '@/lib/claude/client'
import { buildGarmentDetectionPrompt } from '@/lib/claude/prompts'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const imageFile = formData.get('image') as File | null

    if (!imageFile) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    const buffer = await imageFile.arrayBuffer()
    const base64 = Buffer.from(buffer).toString('base64')

    const prompt = buildGarmentDetectionPrompt()
    const resultText = await analyzeImage(base64, prompt)

    const jsonMatch = resultText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')

    const result = JSON.parse(jsonMatch[0])
    return NextResponse.json(result)
  } catch (error) {
    console.error('Garment detection error:', error)
    return NextResponse.json({ error: 'Detection failed', items: [] }, { status: 500 })
  }
}

export const maxDuration = 30
