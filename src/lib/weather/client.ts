import type { WeatherContext, WeatherForecast, DailyWeather } from '@/types'

const BASE_URL = 'https://api.openweathermap.org/data/2.5'
const API_KEY = process.env.OPENWEATHERMAP_API_KEY

export async function getCurrentWeather(city: string, country?: string): Promise<WeatherContext> {
  const query = country ? `${city},${country}` : city
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=imperial`

  const res = await fetch(url, { next: { revalidate: 1800 } })
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`)

  const data = await res.json()

  return {
    temp_f: Math.round(data.main.temp),
    temp_c: Math.round((data.main.temp - 32) * 5 / 9),
    condition: data.weather[0].description,
    icon: data.weather[0].icon,
    location: `${data.name}`,
    humidity: data.main.humidity,
    wind_mph: Math.round(data.wind.speed),
  }
}

export async function getWeatherForecast(city: string, country?: string): Promise<WeatherForecast> {
  const query = country ? `${city},${country}` : city
  const url = `${BASE_URL}/forecast?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=imperial&cnt=40`

  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`Weather forecast API error: ${res.status}`)

  const data = await res.json()

  const dailyMap = new Map<string, DailyWeather>()

  for (const item of data.list) {
    const date = item.dt_txt.split(' ')[0]
    if (!dailyMap.has(date)) {
      dailyMap.set(date, {
        date,
        temp_min_f: Math.round(item.main.temp_min),
        temp_max_f: Math.round(item.main.temp_max),
        temp_min_c: Math.round((item.main.temp_min - 32) * 5 / 9),
        temp_max_c: Math.round((item.main.temp_max - 32) * 5 / 9),
        condition: item.weather[0].description,
        icon: item.weather[0].icon,
      })
    } else {
      const existing = dailyMap.get(date)!
      existing.temp_min_f = Math.min(existing.temp_min_f, Math.round(item.main.temp_min))
      existing.temp_max_f = Math.max(existing.temp_max_f, Math.round(item.main.temp_max))
      existing.temp_min_c = Math.min(existing.temp_min_c, Math.round((item.main.temp_min - 32) * 5 / 9))
      existing.temp_max_c = Math.max(existing.temp_max_c, Math.round((item.main.temp_max - 32) * 5 / 9))
    }
  }

  const daily = Array.from(dailyMap.values()).slice(0, 7)
  const avgMin = Math.round(daily.reduce((s, d) => s + d.temp_min_f, 0) / daily.length)
  const avgMax = Math.round(daily.reduce((s, d) => s + d.temp_max_f, 0) / daily.length)

  return {
    daily,
    summary: `Expect temperatures between ${avgMin}°F and ${avgMax}°F. ${daily[0]?.condition || 'Variable conditions'}.`,
  }
}

export function getWeatherIcon(iconCode: string): string {
  const iconMap: Record<string, string> = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '⛅',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️',
  }
  return iconMap[iconCode] || '🌤️'
}
