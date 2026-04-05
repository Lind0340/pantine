-- Patiné Database Schema
-- Run this in your Supabase SQL editor

-- Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name              TEXT,
  email             TEXT,
  avatar_url        TEXT,

  -- Physical profile
  gender            TEXT CHECK (gender IN ('man', 'woman', 'non-binary', 'prefer_not_to_say')),
  height_cm         INTEGER,
  weight_kg         DECIMAL,
  body_shape        TEXT CHECK (body_shape IN ('rectangle', 'hourglass', 'pear', 'apple', 'inverted_triangle')),

  -- Measurements (cm)
  chest_bust        DECIMAL,
  waist             DECIMAL,
  hips              DECIMAL,
  inseam            DECIMAL,
  shoulder_width    DECIMAL,

  -- Sizing
  top_size          TEXT,
  bottom_size       TEXT,
  shoe_size         TEXT,
  shoe_size_system  TEXT CHECK (shoe_size_system IN ('US', 'EU', 'UK')),

  -- Skin & coloring
  skin_tone         TEXT CHECK (skin_tone IN ('porcelain', 'ivory', 'sand', 'caramel', 'chestnut', 'mahogany', 'ebony', 'onyx')),
  undertone         TEXT CHECK (undertone IN ('cool', 'warm', 'neutral')),
  hair_color        TEXT,
  eye_color         TEXT,

  -- Style profile
  style_vibes       TEXT[] DEFAULT '{}',
  style_avoid       TEXT[] DEFAULT '{}',
  power_palette     TEXT[] DEFAULT '{}',
  caution_palette   TEXT[] DEFAULT '{}',
  occasions         TEXT[] DEFAULT '{}',
  budget_tier       TEXT CHECK (budget_tier IN ('accessible', 'mid', 'luxury', 'mixed')),

  -- Preferences
  home_city         TEXT,
  home_country      TEXT,
  home_timezone     TEXT,
  temperature_unit  TEXT DEFAULT 'fahrenheit' CHECK (temperature_unit IN ('fahrenheit', 'celsius')),

  -- Self-esteem profile
  style_goals       TEXT,
  confidence_pieces TEXT[] DEFAULT '{}',
  style_story       TEXT,
  style_archetype   TEXT,
  style_manifesto   TEXT,

  -- App state
  onboarding_complete BOOLEAN DEFAULT FALSE,
  onboarding_step     INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Wardrobe Items
CREATE TABLE IF NOT EXISTS wardrobe_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  name            TEXT NOT NULL,
  brand           TEXT,
  category        TEXT NOT NULL CHECK (category IN ('tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories', 'bags', 'jewelry')),
  subcategory     TEXT,

  image_url       TEXT,
  image_url_bg_removed TEXT,
  colors          TEXT[] DEFAULT '{}',
  primary_color   TEXT,

  material        TEXT,
  pattern         TEXT CHECK (pattern IN ('solid', 'stripe', 'plaid', 'floral', 'geometric', 'print', 'textured')),
  fit             TEXT,
  formality       TEXT CHECK (formality IN ('casual', 'smart_casual', 'business_casual', 'formal', 'black_tie')),
  season          TEXT[] DEFAULT '{}',
  occasion        TEXT[] DEFAULT '{}',

  is_classic      BOOLEAN DEFAULT FALSE,
  is_investment   BOOLEAN DEFAULT FALSE,
  quality_tier    TEXT CHECK (quality_tier IN ('everyday', 'quality', 'heirloom')),

  confidence_level INTEGER CHECK (confidence_level BETWEEN 1 AND 5),
  notes           TEXT,
  tags            TEXT[] DEFAULT '{}',

  wear_count      INTEGER DEFAULT 0,
  last_worn       DATE,
  cost            DECIMAL,

  ai_detected     BOOLEAN DEFAULT FALSE,
  ai_description  TEXT,
  ai_style_notes  TEXT,

  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Outfits
CREATE TABLE IF NOT EXISTS outfits (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  name            TEXT,
  item_ids        UUID[] DEFAULT '{}',

  occasion        TEXT,
  weather_context JSONB,
  mood            TEXT,
  season          TEXT,

  ai_rationale    TEXT,
  ai_style_note   TEXT,
  ai_confidence_note TEXT,

  rating          INTEGER CHECK (rating BETWEEN 1 AND 5),
  worn_date       DATE,
  worn_count      INTEGER DEFAULT 0,
  is_favorite     BOOLEAN DEFAULT FALSE,
  is_confidence_outfit BOOLEAN DEFAULT FALSE,

  source          TEXT DEFAULT 'user_created' CHECK (source IN ('ai_generated', 'user_created', 'travel_capsule')),

  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Travel Plans
CREATE TABLE IF NOT EXISTS travel_plans (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,

  destination_city    TEXT NOT NULL,
  destination_country TEXT NOT NULL,
  departure_date      DATE NOT NULL,
  return_date         DATE NOT NULL,
  trip_type           TEXT[] DEFAULT '{}',
  trip_vibe           TEXT,

  outfit_ids          UUID[] DEFAULT '{}',
  item_ids            UUID[] DEFAULT '{}',
  packing_list        JSONB,
  missing_items       JSONB,
  weather_forecast    JSONB,

  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Style Journal
CREATE TABLE IF NOT EXISTS style_journal (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  outfit_id       UUID REFERENCES outfits(id) ON DELETE SET NULL,

  worn_date       DATE NOT NULL,
  occasion        TEXT,
  photo_url       TEXT,
  mood_before     INTEGER CHECK (mood_before BETWEEN 1 AND 5),
  mood_after      INTEGER CHECK (mood_after BETWEEN 1 AND 5),
  notes           TEXT,
  compliments     BOOLEAN,

  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS wardrobe_items_user_id_idx ON wardrobe_items(user_id);
CREATE INDEX IF NOT EXISTS wardrobe_items_category_idx ON wardrobe_items(category);
CREATE INDEX IF NOT EXISTS outfits_user_id_idx ON outfits(user_id);
CREATE INDEX IF NOT EXISTS outfits_worn_date_idx ON outfits(worn_date);
CREATE INDEX IF NOT EXISTS travel_plans_user_id_idx ON travel_plans(user_id);
CREATE INDEX IF NOT EXISTS style_journal_user_id_idx ON style_journal(user_id);
CREATE INDEX IF NOT EXISTS style_journal_worn_date_idx ON style_journal(worn_date);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wardrobe_items_updated_at BEFORE UPDATE ON wardrobe_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE wardrobe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE style_journal ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users own their profile" ON profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users own their wardrobe" ON wardrobe_items FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their outfits" ON outfits FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their travel plans" ON travel_plans FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users own their journal" ON style_journal FOR ALL USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
