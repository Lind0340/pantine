# Patiné

> *Style that deepens with time.*

A world-class, AI-powered personal styling application built with Next.js 16, Supabase, and Claude AI. Patiné is not a trend app — it's a personal intelligence layer that lives in your wardrobe, builds your confidence over time, and helps you discover the deepest expression of your personal style.

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- An [Anthropic](https://console.anthropic.com) API key
- An [OpenWeatherMap](https://openweathermap.org/api) API key
- A [Resend](https://resend.com) account (optional, for email)

### 1. Clone and Install

```bash
cd patine-app
npm install
```

### 2. Configure Environment Variables

Copy `.env.local` and fill in your credentials:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Anthropic (Claude)
ANTHROPIC_API_KEY=sk-ant-...

# Weather
OPENWEATHERMAP_API_KEY=your-key

# Resend (optional)
RESEND_API_KEY=re_...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Patiné
```

### 3. Set Up Supabase

1. Create a new Supabase project
2. Run the schema in the SQL editor: `src/lib/supabase/schema.sql`
3. Create a Storage bucket named `wardrobe-images` with public access
4. Enable Email auth (magic links) in Authentication settings

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be taken to the Welcome screen.

---

## Features

### Welcome & Onboarding
- Elegant brand intro with animated wordmark
- 6-step style interview powered by Claude AI:
  1. Introduction & style goals
  2. Physical presence (body shape, sizing)
  3. Coloring analysis → AI-generated Power Palette
  4. Style soul → AI-generated Style Archetype
  5. Optional measurements for fit intelligence
  6. Personalized Style Manifesto

### Wardrobe
- Upload outfit photos → Claude Vision detects individual garments
- Background removal pipeline
- Grid view with category filters and search
- Item detail with AI styling notes, wear count, cost per wear
- "Style this piece" → AI generates outfit ideas

### Home Dashboard
- Location-aware weather integration
- Daily AI-generated style affirmation (personalized)
- Today's outfit recommendation from your wardrobe
- Wardrobe intelligence insights

### Outfit Engine
- Claude generates outfits from your actual wardrobe
- Considers: weather, your power palette, body shape, coloring, recent wear history
- Evocative outfit names ("Quiet Authority", "Tuesday Confidence")
- Warm, specific rationale — never generic
- Confidence mode: mark outfits that make you feel unstoppable
- Wear tracking and outfit journal

### Travel Capsule Planner
- Enter destination + dates + trip type
- Real weather forecast integration
- AI builds complete capsule from your wardrobe
- Day-by-day outfit plan
- Gap analysis: what would elevate the trip (classic investment pieces only)
- Full packing list

### Style Profile
- Your Style Manifesto (AI-written, updates as your wardrobe grows)
- Style DNA: archetype, vibes, occasions
- Power Palette visualization
- Wardrobe statistics: total value, cost per wear, most worn pieces
- Confidence pieces gallery
- Personalized style intelligence insights

### Settings
- Profile management
- Measurements (encrypted, never shared)
- Style preferences
- Privacy controls

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Database | Supabase (PostgreSQL + RLS) |
| Auth | Supabase Auth (magic link) |
| Storage | Supabase Storage |
| AI | Anthropic Claude (`claude-opus-4-5`) |
| Vision AI | Claude Vision (garment detection) |
| Weather | OpenWeatherMap API |
| State | Zustand |
| Animations | Framer Motion |
| Icons | Lucide React |
| Email | Resend |

---

## Design Philosophy

Patiné is built on the belief that great style deepens with age — like the patine that develops on fine leather. The design reflects this:

- **Typography:** Cormorant Garamond (display) + DM Sans (body)
- **Colors:** Sky Blue confidence, Sage Green calm, Champagne Gold luxury
- **Animations:** Nothing jarring — slow fades, gentle slides, graceful reveals
- **Voice:** Warm, specific, empowering. Never generic. Never trend-focused.
- **Self-esteem:** Every interaction built to leave you feeling more capable

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Welcome + Onboarding (public)
│   ├── (app)/           # Main app (protected)
│   └── api/             # API routes
├── components/
│   ├── ui/              # Design system components
│   ├── shared/          # Navigation, layout
│   ├── onboarding/      # Onboarding steps
│   ├── outfits/         # Outfit display
│   ├── wardrobe/        # Wardrobe components
│   └── travel/          # Travel planner
├── lib/
│   ├── supabase/        # DB client + schema
│   ├── claude/          # AI client + prompts
│   ├── weather/         # Weather API client
│   └── animations.ts    # Framer Motion variants
├── store/               # Zustand state
└── types/               # TypeScript interfaces
```

---

## Deployment

Deploy to Vercel:

```bash
vercel --prod
```

Make sure to add all environment variables in your Vercel project settings.

---

*Patiné — helping people feel more at home in their own skin, more confident in their own choices, and more deeply themselves.*
