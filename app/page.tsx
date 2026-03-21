'use client'

import { useEffect, useState, useMemo, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import EventForm from '@/app/components/EventForm'
import HolidayBadge from '@/app/components/HolidayBadge'
import { getHolidaysForDate } from '@/lib/holidays'

const STATES = [
  { code: "alle", name: "Deutschlandweit" },
  { code: "BW", name: "Baden-Württemberg" },
  { code: "BY", name: "Bayern" },
  { code: "BE", name: "Berlin" },
  { code: "BB", name: "Brandenburg" },
  { code: "HB", name: "Bremen" },
  { code: "HH", name: "Hamburg" },
  { code: "HE", name: "Hessen" },
  { code: "MV", name: "Mecklenburg-Vorpommern" },
  { code: "NI", name: "Niedersachsen" },
  { code: "NW", name: "Nordrhein-Westfalen" },
  { code: "RP", name: "Rheinland-Pfalz" },
  { code: "SL", name: "Saarland" },
  { code: "SN", name: "Sachsen" },
  { code: "ST", name: "Sachsen-Anhalt" },
  { code: "SH", name: "Schleswig-Holstein" },
  { code: "TH", name: "Thüringen" },
]

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [events, setEvents] = useState<any[]>([])
  const [profiles, setProfiles] = useState<Record<string, string>>({})
  const [view, setView] = useState<'personal' | 'family'>('personal')
  const [showFamilyInPersonal, setShowFamilyInPersonal] = useState(true)
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'year'>('month')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [showEventForm, setShowEventForm] = useState(false)
  const [selectedStates, setSelectedStates] = useState<string[]>(['alle'])
  const [showStateSelector, setShowStateSelector] = useState(false)
  const selectorRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(e.target as Node)) {
        setShowStateSelector(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const loadProfiles = async () => {
    const { data } = await supabase.from('profiles').select('id, name')
    if (data) {
      const map: Record<string, string> = {}
      data.forEach(p => { map[p.id] = p.name })
      setProfiles(map)
    }
  }

  const loadEvents = async (userId: string) => {
    let query = supabase.from('events').select('*')
    if (view === 'personal') {
      if (showFamilyInPersonal) {
        query = query.or(`user_id.eq.${userId},is_family_event.eq.true`)
      } else {
        query = query.eq('user_id', userId)
      }
    } else {
      query = query.eq('is_family_event', true)
    }
    const { data } = await query.order('start_time', { ascending: true })
    if (data) setEvents(data)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) router.push('/login')
      else {
        setUser(session.user)
        loadEvents(session.user.id)
        loadProfiles()
      }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.push('/login')
      else {
        setUser(session.user)
        loadEvents(session.user.id)
        loadProfiles()
      }
    })
    return () => subscription.unsubscribe()
  }, [view, showFamilyInPersonal])

  useEffect(() => {
    if (!user) return
    const channel = supabase.channel('events-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, () => loadEvents(user.id))
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user, view, showFamilyInPersonal])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  // Kalender-Funktionen
  const getDaysInMonth = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1)
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const startWeekday = firstDay.getDay()
    const days = []
    for (let i = 0; i < (startWeekday === 0 ? 6 : startWeekday - 1); i++) days.push(null)
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i))
    return days
  }

  const getWeekDays = (date: Date) => {
    const startOfWeek = new Date(date)
    const day = date.getDay()
    const diff = date.getDate() - day + (day === 0 ? -6 : 1)
    startOfWeek.setDate(diff)
    const week = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek)
      d.setDate(startOfWeek.getDate() + i)
      week.push(d)
    }
    return week
  }

  const getEventsForDay = (date: Date) => {
    return events.filter(e => new Date(e.start_time).toDateString() === date.toDateString())
  }

  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth()
  const days = getDaysInMonth(currentYear, currentMonth)
  const weekDays = getWeekDays(currentDate)
  const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

  const dayHolidays = useMemo(() => {
    const map = new Map<string, { name: string; states: string[] }[]>()
    const allDates = calendarView === 'month' ? days : weekDays
    allDates.forEach(date => {
      if (date) map.set(date.toDateString(), getHolidaysForDate(date, selectedStates))
    })
    return map
  }, [calendarView === 'month' ? days : weekDays, selectedStates])

  const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6

  if (!user) return <div className="min-h-screen flex items-center justify-center">Laden...</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-100">
      <header className="sticky top-0 z-20 backdrop-blur-xl bg-white/70 border-b shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap justify-between items-center gap-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            📅 Familienkalender
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1 bg-white/50 rounded-xl p-1">
              <button onClick={() => setView('personal')} className={`px-4 py-2 rounded-lg transition ${view === 'personal' ? 'bg-white shadow-md text-indigo-600' : 'text-gray-600'}`}>👤 Mein Kalender</button>
              <button onClick={() => setView('family')} className={`px-4 py-2 rounded-lg transition ${view === 'family' ? 'bg-white shadow-md text-indigo-600' : 'text-gray-600'}`}>👨‍👩‍👧‍👦 Familienkalender</button>
            </div>
            {view === 'personal' && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-white/50 rounded-xl">
                <input type="checkbox" id="showFamily" checked={showFamilyInPersonal} onChange={e => setShowFamilyInPersonal(e.target.checked)} className="w-4 h-4" />
                <label htmlFor="showFamily" className="text-sm text-gray-700 cursor-pointer">👨‍👩‍👧‍👦 Familien-Termine anzeigen</label>
              </div>
            )}
            <div className="flex gap-1 bg-white/50 rounded-xl p-1">
              <button onClick={() => setCalendarView('month')} className={`px-3 py-2 rounded-lg ${calendarView === 'month' ? 'bg-white shadow-md text-indigo-600' : 'text-gray-600'}`}>Monat</button>
              <button onClick={() => setCalendarView('week')} className={`px-3 py-2 rounded-lg ${calendarView === 'week' ? 'bg-white shadow-md text-indigo-600' : 'text-gray-600'}`}>Woche</button>
              <button onClick={() => setCalendarView('year')} className={`px-3 py-2 rounded-lg ${calendarView === 'year' ? 'bg-white shadow-md text-indigo-600' : 'text-gray-600'}`}>Jahr</button>
            </div>
            <div className="relative" ref={selectorRef}>
              <button onClick={() => setShowStateSelector(!showStateSelector)} className="px-3 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl flex items-center gap-2 shadow-md hover:shadow-lg transition">
                🗺️ Feiertage <span className="bg-white/20 px-1.5 rounded-full text-xs">{selectedStates.length}</span>
              </button>
              {showStateSelector && (
                <div className="absolute right-0 mt-2 bg-white rounded-2xl shadow-2xl p-3 z-20 w-64 max-h-96 overflow-y-auto border">
                  <h3 className="font-bold mb-2 text-gray-800">Bundesländer:</h3>
                  {STATES.map(s => (
                    <label key={s.code} className="flex items-center gap-2 py-1.5 px-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                      <input type="checkbox" checked={selectedStates.includes(s.code)} onChange={() => {
                        if (selectedStates.includes(s.code)) setSelectedStates(selectedStates.filter(c => c !== s.code))
                        else setSelectedStates([...selectedStates, s.code])
                      }} className="w-4 h-4" />
                      <span className="text-sm text-gray-700">{s.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <span className="text-sm text-gray-700 bg-white/50 px-3 py-1.5 rounded-xl">👤 {profiles[user?.id] || user?.email?.split('@')[0]}</span>
            <button onClick={handleLogout} className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl shadow-md hover:shadow-lg transition">Abmelden</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6 flex justify-between items-center flex-wrap gap-4">
          {calendarView !== 'year' && (
            <div className="flex gap-3 items-center">
              <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth - 1, 1))} className="p-3 bg-gray-700 text-white rounded-xl w-12 h-12 text-xl font-bold shadow-md hover:shadow-lg transition">←</button>
              <h2 className="text-3xl font-bold text-gray-800">{currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h2>
              <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth + 1, 1))} className="p-3 bg-gray-700 text-white rounded-xl w-12 h-12 text-xl font-bold shadow-md hover:shadow-lg transition">→</button>
            </div>
          )}
          {calendarView === 'year' && (
            <div className="flex gap-3 items-center mx-auto">
              <button onClick={() => setCurrentDate(new Date(currentYear - 1, 0, 1))} className="p-3 bg-gray-700 text-white rounded-xl w-12 h-12 text-xl">←</button>
              <h2 className="text-3xl font-bold text-gray-800">{currentYear}</h2>
              <button onClick={() => setCurrentDate(new Date(currentYear + 1, 0, 1))} className="p-3 bg-gray-700 text-white rounded-xl w-12 h-12 text-xl">→</button>
            </div>
          )}
          <button onClick={() => setShowEventForm(true)} className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl shadow-md hover:shadow-lg transition flex items-center gap-2">➕ Neuer Termin</button>
        </div>

        {/* Monatsansicht */}
        {calendarView === 'month' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-6">
            <div className="grid grid-cols-7 gap-2 mb-4">
              {weekdays.map((day, i) => (
                <div key={day} className={`text-center font-bold py-3 rounded-xl ${i === 5 || i === 6 ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-600'}`}>{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {days.map((date, i) => {
                if (!date) return <div key={i} className="bg-gray-50 rounded-xl p-2 h-40"></div>
                const dayEvents = getEventsForDay(date)
                const holidays = dayHolidays.get(date.toDateString()) || []
                const weekend = isWeekend(date)
                const isToday = new Date().toDateString() === date.toDateString()
                return (
                  <div key={i} className={`rounded-xl p-2 h-44 overflow-y-auto transition-all hover:shadow-xl hover:-translate-y-1 cursor-pointer ${weekend ? 'bg-indigo-50/80 border border-indigo-200' : holidays.length ? 'bg-red-50/80 border border-red-200' : 'bg-white border border-gray-100'} ${isToday ? 'ring-2 ring-indigo-400 shadow-lg' : ''}`}>
                    <div className={`font-bold text-lg ${isToday ? 'text-indigo-600' : weekend ? 'text-indigo-700' : holidays.length ? 'text-red-600' : 'text-gray-700'}`}>{date.getDate()}</div>
                    {holidays.length > 0 && (
                      <div className="mb-1 mt-1 space-y-1">
                        {holidays.map((h, idx) => <HolidayBadge key={idx} name={h.name} states={h.states} />)}
                      </div>
                    )}
                    <div className="space-y-1 mt-1">
                      {dayEvents.slice(0, 3).map(e => (
                        <div key={e.id} className={`text-xs p-1 rounded truncate ${e.is_family_event ? 'bg-indigo-100 text-indigo-700 border-l-2 border-indigo-400' : 'bg-gray-100 text-gray-700'}`}>{e.title}</div>
                      ))}
                      {dayEvents.length > 3 && <div className="text-xs text-gray-400">+{dayEvents.length - 3}</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Wochenansicht */}
        {calendarView === 'week' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-6">
            <div className="grid grid-cols-7 gap-2 mb-4">
              {weekdays.map((day, i) => (
                <div key={day} className={`text-center font-bold py-3 rounded-xl ${i === 5 || i === 6 ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-600'}`}>{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {weekDays.map((date, i) => {
                const dayEvents = getEventsForDay(date)
                const holidays = dayHolidays.get(date.toDateString()) || []
                const weekend = isWeekend(date)
                const isToday = new Date().toDateString() === date.toDateString()
                return (
                  <div key={i} className={`rounded-xl p-2 min-h-[500px] overflow-y-auto transition-all hover:shadow-xl ${weekend ? 'bg-indigo-50/80 border border-indigo-200' : holidays.length ? 'bg-red-50/80 border border-red-200' : 'bg-white border border-gray-100'} ${isToday ? 'ring-2 ring-indigo-400 shadow-lg' : ''}`}>
                    <div className={`font-bold text-center py-2 border-b mb-2 ${isToday ? 'text-indigo-600' : weekend ? 'text-indigo-700' : holidays.length ? 'text-red-600' : 'text-gray-700'}`}>
                      {date.getDate()}. {date.toLocaleDateString('de-DE', { month: 'short' })}
                    </div>
                    {holidays.length > 0 && (
                      <div className="mb-2 space-y-1">
                        {holidays.map((h, idx) => <HolidayBadge key={idx} name={h.name} states={h.states} />)}
                      </div>
                    )}
                    <div className="space-y-1">
                      {dayEvents.map(e => (
                        <div key={e.id} className={`text-xs p-1.5 rounded cursor-pointer ${e.is_family_event ? 'bg-indigo-100 text-indigo-700 border-l-2 border-indigo-400' : 'bg-gray-100 text-gray-700'}`}>
                          <div className="font-medium">{e.title}</div>
                          <div className="text-[10px] text-gray-500">{new Date(e.start_time).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      ))}
                      {dayEvents.length === 0 && <div className="text-xs text-gray-400 text-center py-2">Keine Termine</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Jahresansicht */}
        {calendarView === 'year' && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-6">
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array(12).fill(0).map((_, m) => {
                const monthEvents = events.filter(e => new Date(e.start_time).getMonth() === m && new Date(e.start_time).getFullYear() === currentYear)
                return (
                  <div key={m} onClick={() => { setCurrentDate(new Date(currentYear, m, 1)); setCalendarView('month'); }} className="bg-white rounded-xl p-4 shadow-md hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer text-center">
                    <h3 className="font-bold text-gray-700">{new Date(currentYear, m, 1).toLocaleDateString('de-DE', { month: 'short' })}</h3>
                    <p className="text-2xl font-bold text-indigo-600">{new Date(currentYear, m + 1, 0).getDate()}</p>
                    <p className="text-xs text-gray-400 mt-1">{monthEvents.length} Termine</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>

      {showEventForm && <EventForm userId={user.id} onEventCreated={() => { loadEvents(user.id); setShowEventForm(false); }} onClose={() => setShowEventForm(false)} />}
    </div>
  )
}