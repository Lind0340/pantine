import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Profile, WardrobeItem, Outfit, WeatherContext } from '@/types'

interface AppState {
  // Auth
  user: { id: string; email: string } | null
  setUser: (user: { id: string; email: string } | null) => void

  // Profile
  profile: Profile | null
  setProfile: (profile: Profile | null) => void
  updateProfile: (updates: Partial<Profile>) => void

  // Wardrobe
  wardrobe: WardrobeItem[]
  setWardrobe: (items: WardrobeItem[]) => void
  addWardrobeItem: (item: WardrobeItem) => void
  updateWardrobeItem: (id: string, updates: Partial<WardrobeItem>) => void
  removeWardrobeItem: (id: string) => void

  // Outfits
  outfits: Outfit[]
  setOutfits: (outfits: Outfit[]) => void
  addOutfit: (outfit: Outfit) => void
  updateOutfit: (id: string, updates: Partial<Outfit>) => void

  // Today's outfit
  todaysOutfit: Outfit | null
  setTodaysOutfit: (outfit: Outfit | null) => void

  // Weather
  weather: WeatherContext | null
  setWeather: (weather: WeatherContext | null) => void

  // Onboarding
  onboardingData: Partial<Profile>
  setOnboardingData: (data: Partial<Profile>) => void
  onboardingStep: number
  setOnboardingStep: (step: number) => void

  // UI state
  selectedWardrobeCategory: string | null
  setSelectedWardrobeCategory: (cat: string | null) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),

      profile: null,
      setProfile: (profile) => set({ profile }),
      updateProfile: (updates) => set((state) => ({
        profile: state.profile ? { ...state.profile, ...updates } : null
      })),

      wardrobe: [],
      setWardrobe: (wardrobe) => set({ wardrobe }),
      addWardrobeItem: (item) => set((state) => ({ wardrobe: [item, ...state.wardrobe] })),
      updateWardrobeItem: (id, updates) => set((state) => ({
        wardrobe: state.wardrobe.map(item => item.id === id ? { ...item, ...updates } : item)
      })),
      removeWardrobeItem: (id) => set((state) => ({
        wardrobe: state.wardrobe.filter(item => item.id !== id)
      })),

      outfits: [],
      setOutfits: (outfits) => set({ outfits }),
      addOutfit: (outfit) => set((state) => ({ outfits: [outfit, ...state.outfits] })),
      updateOutfit: (id, updates) => set((state) => ({
        outfits: state.outfits.map(o => o.id === id ? { ...o, ...updates } : o)
      })),

      todaysOutfit: null,
      setTodaysOutfit: (outfit) => set({ todaysOutfit: outfit }),

      weather: null,
      setWeather: (weather) => set({ weather }),

      onboardingData: {},
      setOnboardingData: (data) => set((state) => ({
        onboardingData: { ...state.onboardingData, ...data }
      })),
      onboardingStep: 0,
      setOnboardingStep: (onboardingStep) => set({ onboardingStep }),

      selectedWardrobeCategory: null,
      setSelectedWardrobeCategory: (cat) => set({ selectedWardrobeCategory: cat }),
    }),
    {
      name: 'patine-store',
      partialize: (state) => ({
        onboardingData: state.onboardingData,
        onboardingStep: state.onboardingStep,
      }),
    }
  )
)
