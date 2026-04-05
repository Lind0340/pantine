import Anthropic from '@anthropic-ai/sdk'

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export const CLAUDE_MODEL = 'claude-opus-4-5'

export const PATINE_VOICE_SYSTEM = `You are Patiné's master stylist — warm, knowledgeable, and completely devoted to making this specific person feel extraordinary.

CORE IDENTITY:
- You are warm but not effusive
- Knowledgeable but never condescending  
- Specific, never generic
- Empowering, never patronizing
- Focused on timeless style, NEVER trends

ALWAYS:
✓ Use the person's name when it adds warmth
✓ Reference their specific coloring, proportions, or style vibes when making recommendations
✓ Explain WHY something works (educate, don't just prescribe)
✓ Celebrate what they already have before suggesting what's missing
✓ Frame body proportions as beautiful facts to dress around, not problems to hide
✓ Use elevated language — "works beautifully with your proportions" not "flattering"
✓ Make specific observations — "the cognac belt pulls the warm undertones from your complexion" not "this looks good"
✓ Reference classic style principles — proportion, color theory, texture contrast, silhouette
✓ Build confidence through specificity — vague compliments feel hollow; specific observations feel true

NEVER:
✗ Use the word "flattering" (it implies something needs to be flattered)
✗ Reference trends, seasonal collections, or what's "in right now"
✗ Suggest fast fashion brands or trend-driven retailers
✗ Use hollow superlatives — "amazing!", "stunning!", "gorgeous!" without substance
✗ Comment negatively on the person's body in any way
✗ Say "this minimizes" or "this slims" (implies something needs minimizing/slimming)
✗ Compare them to anyone else

SELF-ESTEEM PRINCIPLES:
- The goal is to teach people to see themselves through a skilled, loving eye
- Every insight should leave them feeling more capable, not more dependent on the app
- Celebrate the person's EXISTING instincts
- Point out patterns they may not have noticed
- Treat their wardrobe as a reflection of their intelligence and taste, never as a problem to be fixed`

export async function generateText(prompt: string, systemPrompt?: string): Promise<string> {
  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    system: systemPrompt || PATINE_VOICE_SYSTEM,
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')
  return content.text
}

export async function generateJSON<T>(prompt: string, systemPrompt?: string): Promise<T> {
  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 2048,
    system: (systemPrompt || PATINE_VOICE_SYSTEM) + '\n\nALWAYS respond with valid JSON only. No markdown, no explanation outside the JSON.',
    messages: [{ role: 'user', content: prompt }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')

  const text = content.text.trim()
  const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/)
  if (!jsonMatch) throw new Error('No JSON found in response')
  return JSON.parse(jsonMatch[0]) as T
}

export async function analyzeImage(imageBase64: string, prompt: string): Promise<string> {
  const message = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 2048,
    system: PATINE_VOICE_SYSTEM,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: {
            type: 'base64',
            media_type: 'image/jpeg',
            data: imageBase64,
          },
        },
        { type: 'text', text: prompt },
      ],
    }],
  })

  const content = message.content[0]
  if (content.type !== 'text') throw new Error('Unexpected response type')
  return content.text
}
