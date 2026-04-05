export type Gender = 'man' | 'woman' | 'non-binary' | 'prefer_not_to_say'
export type BodyShape = 'rectangle' | 'hourglass' | 'pear' | 'apple' | 'inverted_triangle'
export type SkinTone = 'porcelain' | 'ivory' | 'sand' | 'caramel' | 'chestnut' | 'mahogany' | 'ebony' | 'onyx'
export type Undertone = 'cool' | 'warm' | 'neutral'
export type BudgetTier = 'accessible' | 'mid' | 'luxury' | 'mixed'
export type QualityTier = 'everyday' | 'quality' | 'heirloom'
export type Formality = 'casual' | 'smart_casual' | 'business_casual' | 'formal' | 'black_tie'
export type Pattern = 'solid' | 'stripe' | 'plaid' | 'floral' | 'geometric' | 'print' | 'textured'
export type WardrobeCategory = 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories' | 'bags' | 'jewelry'
export type Season = 'spring' | 'summer' | 'fall' | 'winter'
export type OutfitSource = 'ai_generated' | 'user_created' | 'travel_capsule'
export type TripType = 'city' | 'beach' | 'business' | 'wedding' | 'ski' | 'safari' | 'cruise' | 'weekend'

export interface Profile {
  id: string
  name: string | null
  email: string | null
  avatar_url: string | null

  gender: Gender | null
  height_cm: number | null
  weight_kg: number | null
  body_shape: BodyShape | null

  chest_bust: number | null
  waist: number | null
  hips: number | null
  inseam: number | null
  shoulder_width: number | null

  top_size: string | null
  bottom_size: string | null
  shoe_size: string | null
  shoe_size_system: 'US' | 'EU' | 'UK' | null

  skin_tone: SkinTone | null
  undertone: Undertone | null
  hair_color: string | null
  eye_color: string | null

  style_vibes: string[]
  style_avoid: string[]
  power_palette: string[]
  caution_palette: string[]
  occasions: string[]
  budget_tier: BudgetTier | null

  home_city: string | null
  home_country: string | null
  home_timezone: string | null
  temperature_unit: 'fahrenheit' | 'celsius'

  style_goals: string | null
  confidence_pieces: string[]
  style_story: string | null
  style_archetype: string | null
  style_manifesto: string | null

  onboarding_complete: boolean
  onboarding_step: number
  created_at: string
  updated_at: string
}

export interface WardrobeItem {
  id: string
  user_id: string

  name: string
  brand: string | null
  category: WardrobeCategory
  subcategory: string | null

  image_url: string | null
  image_url_bg_removed: string | null
  colors: string[]
  primary_color: string | null

  material: string | null
  pattern: Pattern | null
  fit: string | null
  formality: Formality | null
  season: Season[]
  occasion: string[]

  is_classic: boolean
  is_investment: boolean
  quality_tier: QualityTier | null

  confidence_level: number | null
  notes: string | null
  tags: string[]

  wear_count: number
  last_worn: string | null
  cost: number | null
  cost_per_wear: number | null

  ai_detected: boolean
  ai_description: string | null
  ai_style_notes: string | null

  created_at: string
  updated_at: string
}

export interface Outfit {
  id: string
  user_id: string

  name: string | null
  item_ids: string[]

  occasion: string | null
  weather_context: WeatherContext | null
  mood: string | null
  season: Season | null

  ai_rationale: string | null
  ai_style_note: string | null
  ai_confidence_note: string | null

  rating: number | null
  worn_date: string | null
  worn_count: number
  is_favorite: boolean
  is_confidence_outfit: boolean

  source: OutfitSource

  created_at: string
}

export interface TravelPlan {
  id: string
  user_id: string

  destination_city: string
  destination_country: string
  departure_date: string
  return_date: string
  trip_type: TripType[]

  outfit_ids: string[]
  item_ids: string[]
  packing_list: PackingList | null
  missing_items: MissingItem[] | null
  weather_forecast: WeatherForecast | null

  created_at: string
}

export interface StyleJournalEntry {
  id: string
  user_id: string
  outfit_id: string | null

  worn_date: string
  occasion: string | null
  photo_url: string | null
  mood_before: number | null
  mood_after: number | null
  notes: string | null
  compliments: boolean | null

  created_at: string
}

export interface WeatherContext {
  temp_f: number
  temp_c: number
  condition: string
  icon: string
  location: string
  humidity: number
  wind_mph: number
}

export interface WeatherForecast {
  daily: DailyWeather[]
  summary: string
}

export interface DailyWeather {
  date: string
  temp_min_f: number
  temp_max_f: number
  temp_min_c: number
  temp_max_c: number
  condition: string
  icon: string
}

export interface PackingList {
  categories: PackingCategory[]
  total_items: number
  outfit_count: number
}

export interface PackingCategory {
  name: string
  items: string[]
}

export interface MissingItem {
  name: string
  description: string
  why_needed: string
  investment_note: string
  category: WardrobeCategory
}

export interface DetectedGarment {
  name: string
  category: WardrobeCategory
  colors: string[]
  primary_color: string
  pattern: Pattern
  formality: Formality
  season: Season[]
  style_note: string
  is_classic: boolean
}

export interface OutfitGenerationResult {
  item_ids: string[]
  outfit_name: string
  rationale: string
  style_tip: string
  confidence_note: string
}

export interface StyleProfile {
  power_palette: string[]
  caution_palette: string[]
  style_archetype: string
  style_manifesto: string
  wardrobe_stats: WardrobeStats
}

export interface WardrobeStats {
  total_items: number
  most_worn_item: WardrobeItem | null
  least_worn_item: WardrobeItem | null
  most_worn_color: string | null
  total_value: number
  avg_cost_per_wear: number
  color_distribution: Record<string, number>
  formality_distribution: Record<string, number>
  wardrobe_gaps: string[]
}
