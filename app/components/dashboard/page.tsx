// app/dashboard/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { User, LogOut, Calendar, CheckSquare, ShoppingCart, ChefHat, BarChart2, Home } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [userName, setUserName] = useState('')

  useEffect(() => {
    // Prüfe ob User eingeloggt ist
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login')
      } else {
        setUser(session.user)
        setUserName(session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User')
      }
      setLoading(false)
    })

    // Auth State Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push('/login')
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2d6a9f] mx-auto"></div>
          <p className="mt-4 text-[#7a8fa6]">Lade Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f0f4f8] pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-serif" style={{ fontFamily: "'DM Serif Display', serif", color: '#1a3a5c' }}>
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
        {/* Begrüßung */}
        <div className="mb-8">
          <h2 className="text-2xl font-serif mb-2" style={{ fontFamily: "'DM Serif Display', serif", color: '#1a3a5c' }}>
            {getGreeting()}, {userName}! 👋
          </h2>
          <p className="text-[#7a8fa6]">Willkommen bei FamilyHub – deinem digitalen Familienorganizer.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="w-6 h-6 text-[#2d6a9f]" />
              <h3 className="font-semibold text-[#1a3a5c]">Nächste Termine</h3>
            </div>
            <p className="text-[#7a8fa6] text-sm">Keine Termine heute</p>
            <button className="mt-4 text-sm text-[#2d6a9f] hover:underline">
              + Termin hinzufügen
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <CheckSquare className="w-6 h-6 text-[#2d6a9f]" />
              <h3 className="font-semibold text-[#1a3a5c]">Offene Aufgaben</h3>
            </div>
            <p className="text-[#7a8fa6] text-sm">Keine offenen Aufgaben</p>
            <button className="mt-4 text-sm text-[#2d6a9f] hover:underline">
              + Aufgabe hinzufügen
            </button>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <ShoppingCart className="w-6 h-6 text-[#2d6a9f]" />
              <h3 className="font-semibold text-[#1a3a5c]">Einkaufsliste</h3>
            </div>
            <p className="text-[#7a8fa6] text-sm">Leere Einkaufsliste</p>
            <button className="mt-4 text-sm text-[#2d6a9f] hover:underline">
              Artikel hinzufügen
            </button>
          </div>
        </div>

        {/* Willkommens-Karte */}
        <div className="bg-gradient-to-r from-[#1a3a5c] to-[#2d6a9f] rounded-2xl p-8 text-white">
          <h3 className="text-xl font-serif mb-2">Deine Familien-App ist bereit! 🚀</h3>
          <p className="text-white/80 mb-4">
            Erstelle Termine, Aufgaben, Einkaufslisten und vieles mehr.
          </p>
          <div className="flex gap-3">
            <button className="bg-white text-[#1a3a5c] px-4 py-2 rounded-lg text-sm font-medium hover:bg-opacity-90 transition">
              Loslegen
            </button>
            <button className="border border-white/30 px-4 py-2 rounded-lg text-sm hover:bg-white/10 transition">
              Hilfe
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3">
        <div className="max-w-7xl mx-auto flex justify-around">
          <button className="flex flex-col items-center gap-1 text-[#2d6a9f]">
            <Home className="w-6 h-6" />
            <span className="text-xs">Start</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition">
            <Calendar className="w-6 h-6" />
            <span className="text-xs">Kalender</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition">
            <CheckSquare className="w-6 h-6" />
            <span className="text-xs">Aufgaben</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition">
            <ShoppingCart className="w-6 h-6" />
            <span className="text-xs">Einkauf</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition">
            <ChefHat className="w-6 h-6" />
            <span className="text-xs">Rezepte</span>
          </button>
          <button className="flex flex-col items-center gap-1 text-[#7a8fa6] hover:text-[#2d6a9f] transition">
            <BarChart2 className="w-6 h-6" />
            <span className="text-xs">Analyse</span>
          </button>
        </div>
      </div>
    </div>
  )
}