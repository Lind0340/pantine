import type { Profile, WardrobeItem, WeatherContext } from '@/types'

export function buildOnboardingReflectionPrompt(
  name: string,
  styleGoals: string
): string {
  return `${name} just shared with me: "${styleGoals}"

Write a warm, specific 2-3 sentence reflection on what they shared. This is the first thing they'll read in Patiné. Make them feel truly seen — not praised generically, but understood specifically. Reference the actual content of what they said. End with a sentence that builds anticipation for what we'll build together.

Keep it under 60 words. No hollow superlatives. Make it feel like the beginning of a meaningful conversation.`
}

export function buildColorPalettePrompt(
  name: string,
  skinTone: string,
  undertone: string,
  hairColor: string,
  eyeColor: string
): string {
  return `Based on this person's coloring:
- Skin tone: ${skinTone}
- Undertone: ${undertone}  
- Hair color: ${hairColor}
- Eye color: ${eyeColor}

Generate a JSON response with:
{
  "power_palette": [8 specific colors that objectively work with their coloring — be precise: "deep burgundy" not "red", "cognac" not "orange"],
  "caution_palette": [3-4 colors to be mindful of],
  "palette_narrative": "A 2-3 sentence explanation of WHY these colors work for their specific combination. Reference their actual coloring details. Make it feel like an insight from a colorist who truly sees them.",
  "caution_narrative": "1-2 sentences framing the caution palette positively — these aren't colors to avoid, just ones to approach thoughtfully. Always offer an alternative."
}`
}

export function buildStyleArchetypePrompt(
  name: string,
  styleVibes: string[],
  styleGoals: string,
  styleAvoid: string[],
  occasions: string[],
  budgetTier: string
): string {
  return `Based on ${name}'s style profile:
- Style vibes they connect with: ${styleVibes.join(', ')}
- What they hope to feel/achieve: "${styleGoals}"
- What they never want to wear: ${styleAvoid.join(', ')}
- Their occasions: ${occasions.join(', ')}
- Their approach to investment: ${budgetTier}

Generate a JSON response with:
{
  "style_archetype": "A name for their style identity (2-4 words, evocative — like 'Quiet Elegance' or 'Refined Minimalist')",
  "archetype_description": "A 2-3 sentence paragraph that names and celebrates their specific style identity. This should feel like recognition — like they're reading something that captures exactly who they are. Warm, specific, intelligent. Never use hollow praise."
}`
}

export function buildStyleManifestoPrompt(
  name: string,
  skinTone: string,
  undertone: string,
  hairColor: string,
  styleVibes: string[],
  styleGoals: string,
  styleArchetype: string,
  powerPalette: string[]
): string {
  return `Write a personalized Style Manifesto for ${name}.

Their profile:
- Coloring: ${skinTone} skin with ${undertone} undertones, ${hairColor} hair
- Style identity: ${styleArchetype}
- Style vibes: ${styleVibes.join(', ')}
- What they want to feel: "${styleGoals}"
- Their power colors: ${powerPalette.slice(0, 4).join(', ')}

Write a 4-5 sentence manifesto written directly to them — use "you" and their name. This is the emotional payoff of their onboarding. It should feel like a letter from someone who truly sees them. Reference their specific coloring, their style archetype, their goals. End with a warm welcome to Patiné.

The tone is: intimate, intelligent, celebratory but not excessive, specific not generic.
The last sentence should reference the Patiné philosophy of style deepening with time.

Write ONLY the manifesto text, no JSON, no labels.`
}

export function buildOutfitGenerationPrompt(
  profile: Profile,
  wardrobe: WardrobeItem[],
  weather: WeatherContext | null,
  recentItemIds: string[],
  occasion?: string
): string {
  const wardrobeJSON = wardrobe.map(item => ({
    id: item.id,
    name: item.name,
    category: item.category,
    colors: item.colors,
    primary_color: item.primary_color,
    formality: item.formality,
    season: item.season,
    is_classic: item.is_classic,
    is_investment: item.is_investment,
    pattern: item.pattern,
    confidence_level: item.confidence_level,
  }))

  return `You are Patiné's master stylist. Build a cohesive, elegant outfit for ${profile.name}.

USER PROFILE:
- Name: ${profile.name}
- Style vibes: ${profile.style_vibes?.join(', ') || 'not specified'}
- Power palette: ${profile.power_palette?.join(', ') || 'not specified'}
- Body shape: ${profile.body_shape || 'not specified'}
- Skin tone: ${profile.skin_tone}, undertone: ${profile.undertone}
- Style goals: ${profile.style_goals || 'timeless, confident style'}
- Occasions: ${profile.occasions?.join(', ') || 'daily life'}

TODAY'S CONTEXT:
- Weather: ${weather ? `${weather.temp_f}°F, ${weather.condition}, ${weather.location}` : 'not specified'}
- Occasion: ${occasion || 'daily life'}
- Items worn recently (avoid these IDs): ${recentItemIds.join(', ') || 'none'}

AVAILABLE WARDROBE:
${JSON.stringify(wardrobeJSON, null, 2)}

Select 4-5 specific items that create a cohesive, elegant, timeless outfit. Return JSON:
{
  "item_ids": ["uuid1", "uuid2", ...],
  "outfit_name": "evocative name — like 'Quiet Authority' or 'Tuesday Confidence', never 'Casual Look #1'",
  "rationale": "2-3 sentences in warm stylist voice explaining WHY this works for THIS specific person. Reference their coloring, proportions, or style vibes.",
  "style_tip": "1 sentence of specific styling advice for this outfit",
  "confidence_note": "1 sentence about how this outfit plays to their specific strengths"
}`
}

export function buildTravelCapsulePrompt(
  profile: Profile,
  wardrobe: WardrobeItem[],
  destination: string,
  country: string,
  nights: number,
  tripTypes: string[],
  tripVibe: string,
  weatherSummary: string
): string {
  const wardrobeJSON = wardrobe.map(item => ({
    id: item.id,
    name: item.name,
    category: item.category,
    colors: item.colors,
    formality: item.formality,
    season: item.season,
    is_classic: item.is_classic,
  }))

  return `You are a world-class travel stylist building an elegant capsule wardrobe for ${profile.name}.

TRAVELER PROFILE: ${profile.style_vibes?.join(', ')} | Power palette: ${profile.power_palette?.join(', ')}
DESTINATION: ${destination}, ${country}
DATES: ${nights} nights
WEATHER: ${weatherSummary}
TRIP TYPE: ${tripTypes.join(', ')}
TRIP VIBE: ${tripVibe}

AVAILABLE WARDROBE:
${JSON.stringify(wardrobeJSON, null, 2)}

Build a complete travel capsule. Return JSON:
{
  "items_to_pack": ["uuid1", "uuid2", ...],
  "daily_outfits": [
    { "day": 1, "occasion": "arrival", "item_ids": [...], "outfit_name": "...", "note": "..." }
  ],
  "packing_list": {
    "categories": [
      { "name": "Tops", "items": ["White linen shirt", "Navy knit"] }
    ],
    "total_items": 12,
    "outfit_count": 8
  },
  "gaps_analysis": [
    {
      "name": "Lightweight linen blazer",
      "description": "Versatile layer for evenings",
      "why_needed": "Would transform 4 casual pieces into evening-appropriate outfits",
      "investment_note": "A classic piece that will serve you for 10+ years — look for something in navy or stone",
      "category": "outerwear"
    }
  ],
  "capsule_stats": {
    "total_pieces": 10,
    "total_outfits": 8,
    "versatility_score": "4.2 outfits per piece"
  }
}`
}

export function buildWardrobeGapsPrompt(
  profile: Profile,
  wardrobe: WardrobeItem[]
): string {
  const summary = {
    total: wardrobe.length,
    categories: wardrobe.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    formalityDistribution: wardrobe.reduce((acc, item) => {
      if (item.formality) acc[item.formality] = (acc[item.formality] || 0) + 1
      return acc
    }, {} as Record<string, number>),
    powerPaletteColors: profile.power_palette || [],
    wardrobeColors: [...new Set(wardrobe.flatMap(i => i.colors))],
  }

  return `Analyze this person's wardrobe and identify genuine gaps.

PROFILE: Style vibes: ${profile.style_vibes?.join(', ')}, Occasions: ${profile.occasions?.join(', ')}, Power palette: ${profile.power_palette?.join(', ')}
WARDROBE SUMMARY: ${JSON.stringify(summary)}

Identify 3-5 genuine gaps. Return JSON array:
[
  {
    "observation": "You have X tops and Y bottoms — adding 2 more versatile bottoms would dramatically expand your outfit combinations",
    "type": "proportion_gap | color_gap | occasion_gap | quality_gap",
    "priority": "high | medium | low"
  }
]

Frame each gap as an opportunity. Celebrate what they have first. Be specific, not generic.`
}

export function buildDailyAffirmationPrompt(profile: Profile): string {
  return `Generate a short daily style affirmation for ${profile.name}.

Their profile: ${profile.style_vibes?.join(', ')}, ${profile.style_archetype || ''}, ${profile.skin_tone} coloring

Write ONE sentence (max 15 words) that:
- Celebrates their specific style identity
- Feels genuinely insightful, not generic
- Builds real confidence through specificity
- References something specific about them

Examples of the RIGHT tone:
- "Your instinct for understated elegance is a superpower today. Trust it."
- "The quiet confidence you carry in classic pieces is exactly right."

Write ONLY the affirmation. No labels, no explanation.`
}

export function buildGarmentDetectionPrompt(): string {
  return `You are an expert fashion analyst and personal stylist. Analyze this image and identify every distinct clothing item and accessory visible.

For each item, provide:
1. Descriptive name (e.g., "Navy slim-fit chinos" not just "pants")
2. Category: one of tops/bottoms/outerwear/shoes/accessories/bags/jewelry/dresses
3. Primary color — be specific ("navy blue" not "blue", "cognac" not "brown")
4. All colors present as an array
5. Pattern: solid/stripe/plaid/floral/geometric/print/textured
6. Estimated formality: casual/smart_casual/business_casual/formal/black_tie
7. Season suitability as array: spring/summer/fall/winter
8. A brief style note about this specific piece (1 warm, specific sentence)
9. Whether this appears to be a classic/investment piece (boolean)

Return ONLY valid JSON:
{
  "items": [
    {
      "name": "Navy slim-fit chinos",
      "category": "bottoms",
      "primary_color": "navy blue",
      "colors": ["navy blue"],
      "pattern": "solid",
      "formality": "smart_casual",
      "season": ["spring", "fall", "winter"],
      "style_note": "A versatile workhorse — the slim cut works across occasions from desk to dinner.",
      "is_classic": true
    }
  ]
}`
}
