// lib/weather.ts
// Globaler Wetter-Cache außerhalb der React-Komponente

type WeatherData = any // Du kannst später einen präzisen Typ definieren

let globalWeatherCache: {
  data: WeatherData | null
  timestamp: number
  loading: boolean
  error: string | null
  listeners: Set<() => void>
} = {
  data: null,
  timestamp: 0,
  loading: true,
  error: null,
  listeners: new Set()
}

// Cache-Dauer: 30 Minuten
const CACHE_DURATION = 30 * 60 * 1000

// Wetter laden (nur einmal global)
async function loadWeather() {
  // Wenn schon am Laden, nicht nochmal starten
  if (globalWeatherCache.loading) return
  
  // Wenn Cache noch gültig, nicht laden
  const cacheAge = Date.now() - globalWeatherCache.timestamp
  if (globalWeatherCache.data && cacheAge < CACHE_DURATION) {
    console.log(`✅ Wetter aus globalem Cache (${Math.round(cacheAge / 1000)}s alt)`)
    return
  }
  
  // Prüfe localStorage Cache
  try {
    const cached = localStorage.getItem('weather_cache')
    if (cached) {
      const { data, timestamp } = JSON.parse(cached)
      if (data && Date.now() - timestamp < CACHE_DURATION) {
        console.log(`✅ Wetter aus localStorage (${Math.round((Date.now() - timestamp) / 1000)}s alt)`)
        globalWeatherCache.data = data
        globalWeatherCache.timestamp = timestamp
        globalWeatherCache.loading = false
        globalWeatherCache.error = null
        notifyListeners()
        return
      }
    }
  } catch (e) {
    console.warn('Cache read error:', e)
  }
  
  // Neues Wetter laden
  console.log('🌤️ Lade neues Wetter von API...')
  globalWeatherCache.loading = true
  notifyListeners()
  
  try {
    const response = await fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=49.95&longitude=10.17&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FBerlin&forecast_days=5'
    )
    
    if (!response.ok) throw new Error('Wetter konnte nicht geladen werden')
    
    const data = await response.json()
    const timestamp = Date.now()
    
    // In localStorage speichern
    localStorage.setItem('weather_cache', JSON.stringify({ data, timestamp }))
    
    // Globalen Cache aktualisieren
    globalWeatherCache.data = data
    globalWeatherCache.timestamp = timestamp
    globalWeatherCache.loading = false
    globalWeatherCache.error = null
    
    console.log('✅ Wetter erfolgreich geladen')
  } catch (err: any) {
    console.error('Wetter Fehler:', err)
    globalWeatherCache.error = err.message || 'Fehler beim Laden des Wetters'
    globalWeatherCache.loading = false
  }
  
  notifyListeners()
}

// Benachrichtige alle Komponenten
function notifyListeners() {
  globalWeatherCache.listeners.forEach(listener => listener())
}

// Hook für React-Komponenten
export function useWeather() {
  const [, forceUpdate] = useState(0)
  
  useEffect(() => {
    // Beim ersten Mount: Wetter laden
    loadWeather()
    
    // Listener registrieren
    const listener = () => forceUpdate(x => x + 1)
    globalWeatherCache.listeners.add(listener)
    
    // Cleanup
    return () => {
      globalWeatherCache.listeners.delete(listener)
    }
  }, [])
  
  return {
    weather: globalWeatherCache.data,
    loading: globalWeatherCache.loading,
    error: globalWeatherCache.error
  }
}