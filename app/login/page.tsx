'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation' // WICHTIG: Router importiert
import { Cloud, Sun, CloudRain, Wind, Droplets, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter() // Router initialisiert
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [weather, setWeather] = useState<any>(null)
  const [weatherLoading, setWeatherLoading] = useState(true)
  const hasFetched = useRef(false)

  // Wetter laden (mit Caching gegen Re-Render-Loops)
  useEffect(() => {
    if (hasFetched.current) return
    
    async function fetchWeather() {
      try {
        const cached = localStorage.getItem('weather_cache')
        if (cached) {
          const { data, timestamp } = JSON.parse(cached)
          if (Date.now() - timestamp < 30 * 60 * 1000) {
            setWeather(data)
            setWeatherLoading(false)
            hasFetched.current = true
            return
          }
        }
        
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=49.95&longitude=10.17&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Europe%2FBerlin&forecast_days=1'
        )
        const data = await res.json()
        
        localStorage.setItem('weather_cache', JSON.stringify({
          data,
          timestamp: Date.now()
        }))
        
        setWeather(data)
      } catch (e) {
        console.error('Wetter-Fehler:', e)
      } finally {
        setWeatherLoading(false)
        hasFetched.current = true
      }
    }
    
    fetchWeather()
  }, [])

  const getWeatherIcon = (code: number) => {
    if (code === 0 || code === 1) return <Sun className="w-5 h-5 text-yellow-300" />
    if (code === 2 || code === 3) return <Cloud className="w-5 h-5" />
    if (code >= 51 && code <= 67) return <CloudRain className="w-5 h-5" />
    return <Cloud className="w-5 h-5" />
  }

  const getWeatherDescription = (code: number) => {
    const map: Record<number, string> = {
      0: 'Klarer Himmel', 1: 'Überwiegend klar', 2: 'Teilweise bewölkt',
      3: 'Bewölkt', 45: 'Neblig', 51: 'Leichter Regen', 61: 'Regen',
      71: 'Schneefall', 80: 'Regenschauer', 95: 'Gewitter'
    }
    return map[code] || 'Aktuelles Wetter'
  }

  // --- AUTH FUNKTION ---
  async function handleAuth() {
    setLoading(true)
    setMessage('')
    
    try {
      if (tab === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ 
          email: email.trim(), 
          password 
        })
        
        if (error) {
          setMessage(error.message)
          setLoading(false)
          return
        }
        
        if (data?.session) {
          // WICHTIG: Refresh erzwingen, damit Middleware/Dashboard die Session erkennt
          router.refresh() 
          router.push('/dashboard')
        } else {
          setMessage('Anmeldung erfolgreich, aber keine Sitzung gefunden. Bitte E-Mail prüfen.')
        }
        
      } else {
        if (password.length < 6) {
          setMessage('Das Passwort muss mindestens 6 Zeichen lang sein.')
          setLoading(false)
          return
        }
        
        const { data, error } = await supabase.auth.signUp({ 
          email: email.trim(), 
          password,
          options: { 
            data: { 
              name: name.trim() || email.split('@')[0] 
            } 
          } 
        })
        
        if (error) {
          setMessage(error.message)
          setLoading(false)
          return
        }
        
        if (data.user) {
          setMessage('✅ Account erstellt! Bitte bestätige deine E-Mail-Adresse (oder logge dich ein, falls deaktiviert).')
          setTab('login')
        }
      }
    } catch (err: any) {
      setMessage('Fehler: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({ 
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` }
    })
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f0f4f8]">
      {/* Linke Seite */}
      <div className="md:w-1/2 bg-gradient-to-br from-[#1a3a5c] via-[#2d6a9f] to-[#4a9fd4] p-8 md:p-12 text-white flex flex-col justify-between">
        <div>
          <h1 className="text-4xl mb-1" style={{ fontFamily: "'DM Serif Display', serif" }}>FamilyHub</h1>
          <p className="text-white/70 text-sm">Dein digitales Zuhause</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 my-8 border border-white/20">
          <h2 className="text-[#FFD166] font-medium mb-4 flex items-center gap-2">
            {weather && getWeatherIcon(weather.current?.weather_code)}
            Wetter in Grettstadt
          </h2>
          {weatherLoading ? (
            <Loader2 className="w-6 h-6 animate-spin mx-auto" />
          ) : weather ? (
            <div>
              <div className="text-5xl font-light mb-2">{Math.round(weather.current.temperature_2m)}°C</div>
              <p className="text-white/80 mb-4">{getWeatherDescription(weather.current.weather_code)}</p>
              <div className="flex gap-4 text-sm opacity-80">
                <span className="flex items-center gap-1"><Droplets className="w-4 h-4" /> {weather.current.relative_humidity_2m}%</span>
                <span className="flex items-center gap-1"><Wind className="w-4 h-4" /> {Math.round(weather.current.wind_speed_10m)} km/h</span>
              </div>
            </div>
          ) : <p>Wetterdaten nicht verfügbar</p>}
        </div>
        <p className="text-white/60 text-sm">Organisiere deine Familie an einem Ort.</p>
      </div>

      {/* Rechte Seite */}
      <div className="md:w-1/2 flex items-center justify-center p-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md border border-gray-100">
          <h2 className="text-2xl mb-2 text-[#1a3a5c]" style={{ fontFamily: "'DM Serif Display', serif" }}>
            {tab === 'login' ? 'Willkommen zurück' : 'Konto erstellen'}
          </h2>
          <p className="text-[#7a8fa6] text-sm mb-6">Melde dich an, um zum Dashboard zu gelangen.</p>

          <div className="flex gap-2 p-1 bg-[#f0f4f8] rounded-xl mb-6">
            <button onClick={() => setTab('login')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${tab === 'login' ? 'bg-[#2d6a9f] text-white shadow' : 'text-[#7a8fa6]'}`}>Anmelden</button>
            <button onClick={() => setTab('register')} className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${tab === 'register' ? 'bg-[#2d6a9f] text-white shadow' : 'text-[#7a8fa6]'}`}>Registrieren</button>
          </div>

          <div className="space-y-4">
            {tab === 'register' && (
              <div>
                <label className="text-xs font-bold text-[#1a3a5c] uppercase ml-1">Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Max Mustermann" className="w-full px-4 py-3 mt-1 rounded-xl border border-gray-200 focus:border-[#2d6a9f] outline-none transition" />
              </div>
            )}
            <div>
              <label className="text-xs font-bold text-[#1a3a5c] uppercase ml-1">E-Mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="familie@beispiel.de" className="w-full px-4 py-3 mt-1 rounded-xl border border-gray-200 focus:border-[#2d6a9f] outline-none transition" />
            </div>
            <div>
              <label className="text-xs font-bold text-[#1a3a5c] uppercase ml-1">Passwort</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 mt-1 rounded-xl border border-gray-200 focus:border-[#2d6a9f] outline-none transition" />
            </div>
            <button onClick={handleAuth} disabled={loading} className="w-full bg-[#2d6a9f] hover:bg-[#1a3a5c] text-white py-3 rounded-xl font-medium transition disabled:opacity-50 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {tab === 'login' ? 'Anmelden' : 'Konto erstellen'}
            </button>
          </div>

          {message && (
            <div className={`mt-4 p-3 rounded-lg text-sm text-center ${message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {message}
            </div>
          )}

          <div className="flex items-center gap-3 my-6 text-[#7a8fa6] text-xs uppercase tracking-widest">
            <div className="flex-1 h-px bg-gray-200"/> oder <div className="flex-1 h-px bg-gray-200"/>
          </div>

          <button onClick={handleGoogle} className="w-full py-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition flex items-center justify-center gap-3 text-[#1a3a5c] font-medium">
            <svg width="20" height="20" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Mit Google anmelden
          </button>
        </div>
      </div>
    </div>
  )
}