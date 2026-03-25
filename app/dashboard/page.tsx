// app/dashboard/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { 
  LogOut, User, Home, Calendar, CheckSquare, ShoppingCart, 
  ChefHat, BarChart2, Cloud, Sun, CloudRain, Wind, Droplets,
  Plus, Check, Trash2, ArrowRight, Loader2
} from 'lucide-react'

// Wetter-Typen
interface WeatherData {
  current: {
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    weather_code: number
    wind_speed_10m: number
  }
  daily: {
    time: string[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    weather_code: number[]
  }
}

// Task-Typ
interface Task {
  id: string
  text: string
  is_done: boolean
  created_at: string
}

// Event-Typ
interface CalendarEvent {
  id: string
  title: string
  date: string
  time?: string
  color: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [weatherLoading, setWeatherLoading] = useState(true)
  const [tasks, setTasks] = useState<Task[]>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [tasksLoading, setTasksLoading] = useState(true)

  // Benutzer prüfen
  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        router.push('/login')
      } else {
        setUser(session.user)
        // Lade Daten nach erfolgreichem Login
        loadTasks(session.user.id)
        loadEvents(session.user.id)
      }
      setLoading(false)
    }
    
    checkAuth()
  }, [router])

  // Wetter laden
  useEffect(() => {
    async function fetchWeather() {
      try {
        // Prüfe Cache
        const cached = localStorage.getItem('weather_cache')
        if (cached) {
          const { data, timestamp } = JSON.parse(cached)
          if (Date.now() - timestamp < 30 * 60 * 1000) {
            setWeather(data)
            setWeatherLoading(false)
            return
          }
        }
        
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=49.95&longitude=10.17&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Europe%2FBerlin&forecast_days=5'
        )
        const data = await res.json()
        
        localStorage.setItem('weather_cache', JSON.stringify({
          data,
          timestamp: Date.now()
        }))
        
        setWeather(data)
      } catch (error) {
        console.error('Wetter-Fehler:', error)
      } finally {
        setWeatherLoading(false)
      }
    }
    
    fetchWeather()
  }, [])

  // Aufgaben laden
  async function loadTasks(userId: string) {
    try {
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', userId)
        .eq('is_done', false)
        .order('created_at', { ascending: false })
        .limit(3)
      
      if (!error && data) {
        setTasks(data)
      }
    } catch (error) {
      console.error('Tasks laden fehlgeschlagen:', error)
    } finally {
      setTasksLoading(false)
    }
  }

  // Termine laden
  async function loadEvents(userId: string) {
    try {
      const today = new Date().toISOString().split('T')[0]
      const { data, error } = await supabase
        .from('calendar_events')
        .select('*')
        .eq('user_id', userId)
        .gte('date', today)
        .order('date', { ascending: true })
        .limit(3)
      
      if (!error && data) {
        setEvents(data)
      }
    } catch (error) {
      console.error('Events laden fehlgeschlagen:', error)
    }
  }

  // Aufgabe abhaken
  async function toggleTask(taskId: string) {
    try {
      const { error } = await supabase
        .from('todos')
        .update({ is_done: true })
        .eq('id', taskId)
      
      if (!error) {
        setTasks(tasks.filter(task => task.id !== taskId))
      }
    } catch (error) {
      console.error('Task aktualisieren fehlgeschlagen:', error)
    }
  }

  // Aufgabe löschen
  async function deleteTask(taskId: string) {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', taskId)
      
      if (!error) {
        setTasks(tasks.filter(task => task.id !== taskId))
      }
    } catch (error) {
      console.error('Task löschen fehlgeschlagen:', error)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Guten Morgen'
    if (hour < 18) return 'Guten Tag'
    return 'Guten Abend'
  }

  const getWeatherIcon = (code: number) => {
    if (code === 0 || code === 1) return <Sun className="w-8 h-8 text-yellow-300" />
    if (code === 2 || code === 3) return <Cloud className="w-8 h-8 text-white/80" />
    if (code >= 51 && code <= 67) return <CloudRain className="w-8 h-8 text-blue-200" />
    return <Cloud className="w-8 h-8 text-white/80" />
  }

  const getWeatherDescription = (code: number): string => {
    const map: Record<number, string> = {
      0: 'Klarer Himmel', 1: 'Überwiegend klar', 2: 'Teilweise bewölkt',
      3: 'Bewölkt', 45: 'Neblig', 51: 'Leichter Regen', 61: 'Regen',
      71: 'Schneefall', 80: 'Regenschauer', 95: 'Gewitter'
    }
    return map[code] || 'Aktuelles Wetter'
  }

  const getEventColor = (color: string) => {
    const colors: Record<string, string> = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      red: 'bg-red-500',
      yellow: 'bg-yellow-500',
      purple: 'bg-purple-500'
    }
    return colors[color] || 'bg-[#2d6a9f]'
  }

  const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#2d6a9f] mx-auto mb-4" />
          <p className="text-[#7a8fa6]">Lade Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl" style={{ fontFamily: "'DM Serif Display', serif", color: '#1a3a5c' }}>
            FamilyHub
          </h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-[#2d6a9f]" />
              <span className="text-sm text-[#1a3a5c]">{userName}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title="Abmelden"
            >
              <LogOut className="w-5 h-5 text-[#7a8fa6]" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Begrüßung + Datum */}
        <div className="mb-8">
          <h2 className="text-2xl mb-2" style={{ fontFamily: "'DM Serif Display', serif", color: '#1a3a5c' }}>
            {getGreeting()}, {userName}! 👋
          </h2>
          <p className="text-[#7a8fa6]">
            {new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        {/* Wetter Widget */}
        <div className="bg-gradient-to-r from-[#1a3a5c] to-[#2d6a9f] rounded-2xl p-6 mb-8 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Cloud className="w-5 h-5" />
            <h3 className="font-medium">Wetter in Grettstadt</h3>
          </div>
          
          {weatherLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : weather ? (
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                {getWeatherIcon(weather.current.weather_code)}
                <div>
                  <div className="text-4xl font-bold">
                    {Math.round(weather.current.temperature_2m)}°C
                  </div>
                  <div className="text-white/80 text-sm">
                    Gefühlt {Math.round(weather.current.apparent_temperature)}°
                  </div>
                </div>
                <div className="border-l border-white/20 pl-4">
                  <div className="text-sm">{getWeatherDescription(weather.current.weather_code)}</div>
                  <div className="flex gap-3 mt-1 text-sm text-white/70">
                    <span className="flex items-center gap-1">
                      <Droplets className="w-3 h-3" /> {weather.current.relative_humidity_2m}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Wind className="w-3 h-3" /> {Math.round(weather.current.wind_speed_10m)} km/h
                    </span>
                  </div>
                </div>
              </div>
              
              {/* 3-Tage Vorschau */}
              {weather.daily && (
                <div className="flex gap-4">
                  {weather.daily.time.slice(1, 4).map((day, idx) => (
                    <div key={idx} className="text-center">
                      <div className="text-xs text-white/60">
                        {new Date(day).toLocaleDateString('de-DE', { weekday: 'short' })}
                      </div>
                      <div className="text-sm font-medium mt-1">
                        {Math.round(weather.daily.temperature_2m_max[idx + 1])}°
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-white/60">Wetter nicht verfügbar</p>
          )}
        </div>

        {/* Grid Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Nächste Termine */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-6 h-6 text-[#2d6a9f]" />
                <h3 className="font-semibold text-[#1a3a5c]">Nächste Termine</h3>
              </div>
              <button 
                onClick={() => router.push('/kalender')}
                className="text-sm text-[#2d6a9f] hover:underline flex items-center gap-1"
              >
                Alle <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            
            {events.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-[#7a8fa6]/30 mx-auto mb-2" />
                <p className="text-[#7a8fa6] text-sm">Keine anstehenden Termine</p>
                <button className="mt-3 text-sm text-[#2d6a9f] hover:underline">
                  + Termin hinzufügen
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {events.map((event) => (
                  <div key={event.id} className="flex items-center gap-3 p-3 bg-[#f0f4f8] rounded-xl">
                    <div className={`w-3 h-3 rounded-full ${getEventColor(event.color)}`} />
                    <div className="flex-1">
                      <div className="font-medium text-[#1a3a5c]">{event.title}</div>
                      <div className="text-xs text-[#7a8fa6]">
                        {new Date(event.date).toLocaleDateString('de-DE')}
                        {event.time && ` · ${event.time}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Offene Aufgaben */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <CheckSquare className="w-6 h-6 text-[#2d6a9f]" />
                <h3 className="font-semibold text-[#1a3a5c]">Offene Aufgaben</h3>
              </div>
              <button 
                onClick={() => router.push('/aufgaben')}
                className="text-sm text-[#2d6a9f] hover:underline flex items-center gap-1"
              >
                Alle <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            
            {tasksLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-[#2d6a9f]" />
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-8">
                <CheckSquare className="w-12 h-12 text-[#7a8fa6]/30 mx-auto mb-2" />
                <p className="text-[#7a8fa6] text-sm">Keine offenen Aufgaben</p>
                <button className="mt-3 text-sm text-[#2d6a9f] hover:underline">
                  + Aufgabe hinzufügen
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-3 bg-[#f0f4f8] rounded-xl group">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="w-5 h-5 rounded border-2 border-[#2d6a9f] hover:bg-[#2d6a9f]/10 flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-[#2d6a9f] opacity-0 group-hover:opacity-100" />
                    </button>
                    <div className="flex-1">
                      <div className="text-[#1a3a5c]">{task.text}</div>
                      <div className="text-xs text-[#7a8fa6]">
                        {new Date(task.created_at).toLocaleDateString('de-DE')}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded transition"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Einkaufsliste Vorschau */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-6 h-6 text-[#2d6a9f]" />
              <h3 className="font-semibold text-[#1a3a5c]">Einkaufsliste</h3>
            </div>
            <button 
              onClick={() => router.push('/einkauf')}
              className="text-sm text-[#2d6a9f] hover:underline flex items-center gap-1"
            >
              Zur Liste <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          <div className="text-center py-8">
            <ShoppingCart className="w-12 h-12 text-[#7a8fa6]/30 mx-auto mb-2" />
            <p className="text-[#7a8fa6] text-sm">Deine Einkaufsliste ist leer</p>
            <button className="mt-3 text-sm text-[#2d6a9f] hover:underline">
              + Artikel hinzufügen
            </button>
          </div>
        </div>

        {/* Willkommens-Karte / Tipp */}
        <div className="bg-gradient-to-r from-[#1a3a5c] to-[#2d6a9f] rounded-2xl p-8 text-white">
          <h3 className="text-xl mb-2" style={{ fontFamily: "'DM Serif Display', serif" }}>
            🚀 Deine Familien-App ist bereit!
          </h3>
          <p className="text-white/80 mb-4">
            Erstelle Termine, Aufgaben, Einkaufslisten und vieles mehr. Alles an einem Ort für deine ganze Familie.
          </p>
          <div className="flex gap-3 flex-wrap">
            <button 
              onClick={() => router.push('/kalender')}
              className="bg-white text-[#1a3a5c] px-4 py-2 rounded-lg text-sm font-medium hover:bg-opacity-90 transition"
            >
              Ersten Termin erstellen
            </button>
            <button 
              onClick={() => router.push('/aufgaben')}
              className="border border-white/30 px-4 py-2 rounded-lg text-sm hover:bg-white/10 transition"
            >
              Aufgabe hinzufügen
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3">
        <div className="max-w-7xl mx-auto flex justify-around">
          <button 
            onClick={() => router.push('/dashboard')}
            className="flex flex-col items-center gap-1 text-[#2d6a9f]"
          >
            <Home className="w-6 h-6" />
            <span className="text-xs">Start</span>
          </button>
          <button 
            onClick={() => router.push('/kalender')}
            className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition"
          >
            <Calendar className="w-6 h-6" />
            <span className="text-xs">Kalender</span>
          </button>
          <button 
            onClick={() => router.push('/aufgaben')}
            className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition"
          >
            <CheckSquare className="w-6 h-6" />
            <span className="text-xs">Aufgaben</span>
          </button>
          <button 
            onClick={() => router.push('/einkauf')}
            className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition"
          >
            <ShoppingCart className="w-6 h-6" />
            <span className="text-xs">Einkauf</span>
          </button>
          <button 
            onClick={() => router.push('/rezepte')}
            className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition"
          >
            <ChefHat className="w-6 h-6" />
            <span className="text-xs">Rezepte</span>
          </button>
          <button 
            onClick={() => router.push('/analyse')}
            className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition"
          >
            <BarChart2 className="w-6 h-6" />
            <span className="text-xs">Analyse</span>
          </button>
        </div>
      </div>
    </div>
  )
}