import { NextResponse } from 'next/server'
import { getCurrentWeather } from '@/lib/weather/client'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const city = searchParams.get('city') || 'New York'
    const country = searchParams.get('country') || undefined

    const weather = await getCurrentWeather(city, country)
    return NextResponse.json(weather)
  } catch (error) {
    console.error('Weather error:', error)
    return NextResponse.json({ error: 'Weather unavailable' }, { status: 500 })
  }
}
