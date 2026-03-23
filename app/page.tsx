'use client'

import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import EventForm from '@/app/components/EventForm'
import HolidayBadge from '@/app/components/HolidayBadge'
import { getHolidaysForDate } from '@/lib/holidays'
import { Calendar, CheckSquare, BookOpen, Plus, ChevronLeft, ChevronRight, ShoppingBag, Utensils, X, Search, Sparkles, Sun, Star } from 'lucide-react'

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [events, setEvents] = useState<any[]>([])
  const [profiles, setProfiles] = useState<Record<string, string>>({})
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'lists' | 'recipes'>('dashboard')
  const [view, setView] = useState<'personal' | 'family'>('personal')
  const [showFamilyInPersonal, setShowFamilyInPersonal] = useState(true)
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'year'>('month')
  const [currentDate, setCurrentDate] = useState(new Date())
  const [showEventForm, setShowEventForm] = useState(false)
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear())
  const [todos, setTodos] = useState<{ id: number; text: string; done: boolean }[]>([
    { id: 1, text: 'Yoga Session', done: false },
    { id: 2, text: 'Meditation', done: false },
    { id: 3, text: 'Wochenplanung', done: true },
    { id: 4, text: 'Einkaufen gehen', done: false },
  ])
  const [shoppingList, setShoppingList] = useState<{ id: number; item: string; quantity: number }[]>([
    { id: 1, item: 'Bananen', quantity: 4 },
    { id: 2, item: 'Hafermilch', quantity: 2 },
    { id: 3, item: 'Quinoa', quantity: 1 },
    { id: 4, item: 'Avocado', quantity: 2 },
  ])
  const [newTodo, setNewTodo] = useState('')
  const [newItem, setNewItem] = useState('')
  const [newQuantity, setNewQuantity] = useState(1)
  const router = useRouter()

  const years = Array.from({ length: 11 }, (_, i) => currentDate.getFullYear() - 5 + i)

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

  const addTodo = () => {
    if (newTodo.trim()) {
      setTodos([...todos, { id: Date.now(), text: newTodo, done: false }])
      setNewTodo('')
    }
  }

  const toggleTodo = (id: number) => {
    setTodos(todos.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(t => t.id !== id))
  }

  const addShoppingItem = () => {
    if (newItem.trim()) {
      setShoppingList([...shoppingList, { id: Date.now(), item: newItem, quantity: newQuantity }])
      setNewItem('')
      setNewQuantity(1)
    }
  }

  const deleteShoppingItem = (id: number) => {
    setShoppingList(shoppingList.filter(i => i.id !== id))
  }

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
  const monthNames = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']

  const dayHolidays = useMemo(() => {
    const map = new Map<string, { name: string; states: string[] }[]>()
    const allDates = calendarView === 'month' ? days : weekDays
    allDates.forEach(date => {
      if (date) map.set(date.toDateString(), getHolidaysForDate(date))
    })
    return map
  }, [calendarView === 'month' ? days : weekDays])

  const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6

  const recipes = [
    { id: 1, name: 'Quinoa Bowl', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500', ingredients: ['Quinoa', 'Avocado', 'Kichererbsen'], time: '20 min' },
    { id: 2, name: 'Buddha Bowl', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500', ingredients: ['Reis', 'Tofu', 'Brokkoli'], time: '25 min' },
    { id: 3, name: 'Smoothie Bowl', image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=500', ingredients: ['Beeren', 'Banane', 'Müsli'], time: '10 min' },
  ]

  if (!user) return <div className="min-h-screen flex items-center justify-center">Laden...</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
      {/* Header Navigation */}
      <header className="sticky top-0 z-30 bg-white/40 backdrop-blur-xl border-b border-white/60">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center shadow-md">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="font-semibold text-gray-800">Planer Pro</span>
              </div>
              
              <nav className="flex gap-1">
                {[
                  { id: 'dashboard', label: 'Übersicht' },
                  { id: 'calendar', label: 'Kalender' },
                  { id: 'lists', label: 'Listen' },
                  { id: 'recipes', label: 'Rezepte' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`nav-link ${activeTab === tab.id ? 'nav-link-active' : ''}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative hidden md:block">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Suchen..."
                  className="pl-9 pr-4 py-1.5 bg-white/80 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-blue-400/50 focus:border-blue-400 outline-none w-48"
                />
              </div>
              <button onClick={() => setShowEventForm(true)} className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-full text-sm font-medium shadow-md hover:shadow-lg transition flex items-center gap-1">
                <Plus className="w-4 h-4" /> ADD NEW
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white text-sm font-medium shadow-md">
                  {profiles[user?.id]?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-sm text-gray-600 hidden sm:block">{profiles[user?.id] || user?.email?.split('@')[0]}</span>
                <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-red-500 transition">Logout</button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* To-Do Liste */}
            <div className="lg:col-span-3 glass-card-master p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-purple-500" />
                TO-DO
              </h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {todos.map(todo => (
                  <div key={todo.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/80 transition group">
                    <button onClick={() => toggleTodo(todo.id)} className={`w-4 h-4 rounded border-2 flex items-center justify-center ${todo.done ? 'bg-purple-500 border-purple-500' : 'border-gray-300'}`}>
                      {todo.done && <div className="w-2 h-2 rounded-sm bg-white" />}
                    </button>
                    <span className={`text-sm flex-1 ${todo.done ? 'line-through text-gray-400' : 'text-gray-700'}`}>{todo.text}</span>
                    <button onClick={() => deleteTodo(todo.id)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                  placeholder="Neue Aufgabe..."
                  className="flex-1 px-3 py-1.5 bg-white/80 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-purple-400/50 outline-none"
                />
                <button onClick={addTodo} className="px-3 py-1.5 bg-purple-500/10 text-purple-600 rounded-full text-sm hover:bg-purple-500/20 transition">+</button>
              </div>
            </div>

            {/* Daily Planner */}
            <div className="lg:col-span-6 glass-card-master p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Sun className="w-5 h-5 text-blue-500" />
                  Tagesplaner
                </h3>
                <div className="text-right">
                  <p className="text-xs text-gray-500">{new Date().toLocaleDateString('de-DE', { weekday: 'long' })}</p>
                  <p className="text-lg font-semibold text-gray-800">{new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                {events.filter(e => new Date(e.start_time).toDateString() === new Date().toDateString()).slice(0, 4).map(e => (
                  <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/50 hover:bg-white transition cursor-pointer border border-gray-100">
                    <div className="w-14 text-center">
                      <p className="text-xs font-medium text-blue-600">{new Date(e.start_time).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{e.title}</p>
                      {e.location && <p className="text-xs text-gray-500">{e.location}</p>}
                    </div>
                    {e.is_family_event && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-600 rounded-full text-xs">Familie</span>
                    )}
                  </div>
                ))}
                {events.filter(e => new Date(e.start_time).toDateString() === new Date().toDateString()).length === 0 && (
                  <div className="text-center py-8">
                    <Star className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Keine Termine heute</p>
                    <button onClick={() => setShowEventForm(true)} className="mt-2 text-blue-500 text-sm hover:underline">+ Termin erstellen</button>
                  </div>
                )}
              </div>
            </div>

            {/* Rechte Sidebar */}
            <div className="lg:col-span-3 space-y-6">
              <div className="glass-card-master p-5">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-1">
                    <Calendar className="w-4 h-4 text-blue-500" />
                    {new Date().toLocaleDateString('de-DE', { month: 'long' })}
                  </h4>
                  <div className="flex gap-1">
                    <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth - 1, 1))} className="w-6 h-6 rounded-full bg-white/80 flex items-center justify-center text-xs hover:bg-white">←</button>
                    <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth + 1, 1))} className="w-6 h-6 rounded-full bg-white/80 flex items-center justify-center text-xs hover:bg-white">→</button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
                  {['M', 'D', 'M', 'D', 'F', 'S', 'S'].map(d => (
                    <span key={d} className="text-gray-400 py-1">{d}</span>
                  ))}
                  {Array.from({ length: new Date(currentYear, currentMonth + 1, 0).getDate() }).map((_, i) => {
                    const dayNum = i + 1
                    const hasEvent = events.some(e => new Date(e.start_time).getDate() === dayNum && new Date(e.start_time).getMonth() === currentMonth)
                    const isToday = new Date().getDate() === dayNum && new Date().getMonth() === currentMonth
                    return (
                      <div key={dayNum} className={`py-1 cursor-pointer rounded-full transition ${isToday ? 'bg-blue-500 text-white' : hasEvent ? 'text-blue-500 font-medium' : 'text-gray-500 hover:text-gray-700'}`}>
                        {dayNum}
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="glass-card-master overflow-hidden">
                <img src={recipes[0].image} alt={recipes[0].name} className="w-full h-32 object-cover" />
                <div className="p-3">
                  <div className="flex items-center gap-1 mb-1">
                    <Utensils className="w-3 h-3 text-orange-500" />
                    <span className="text-xs text-orange-500">{recipes[0].time}</span>
                  </div>
                  <h4 className="font-semibold text-gray-800 text-sm">{recipes[0].name}</h4>
                  <button className="mt-2 text-xs text-blue-500 hover:text-blue-600 transition">Rezept öffnen →</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Kalender-Tab */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            {/* Mein/Familie Toggle - nur Text, aktiv wird oval */}
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                <button onClick={() => setView('personal')} className={`secondary-link ${view === 'personal' ? 'secondary-link-active' : ''}`}>
                  👤 Mein Kalender
                </button>
                <button onClick={() => setView('family')} className={`secondary-link ${view === 'family' ? 'secondary-link-active' : ''}`}>
                  👨‍👩‍👧‍👦 Familienkalender
                </button>
              </div>
              {view === 'personal' && (
                <label className="flex items-center gap-1 text-sm text-gray-500 cursor-pointer">
                  <input type="checkbox" checked={showFamilyInPersonal} onChange={e => setShowFamilyInPersonal(e.target.checked)} className="w-3.5 h-3.5 rounded text-blue-500" />
                  <span>Familie anzeigen</span>
                </label>
              )}
            </div>

            {/* Kalender Navigation */}
            {calendarView !== 'year' && (
              <div className="flex justify-between items-center">
                <div className="flex gap-2 items-center">
                  <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth - 1, 1))} className="p-2 rounded-full bg-white/80 hover:bg-white transition">
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <h2 className="text-xl font-semibold text-gray-800">
                    {currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
                  </h2>
                  <button onClick={() => setCurrentDate(new Date(currentYear, currentMonth + 1, 1))} className="p-2 rounded-full bg-white/80 hover:bg-white transition">
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setCalendarView('month')} className={`modern-btn ${calendarView === 'month' ? 'modern-btn-active' : ''}`}>Monat</button>
                  <button onClick={() => setCalendarView('week')} className={`modern-btn ${calendarView === 'week' ? 'modern-btn-active' : ''}`}>Woche</button>
                  <button onClick={() => setCalendarView('year')} className={`modern-btn ${calendarView === 'year' ? 'modern-btn-active' : ''}`}>Jahr</button>
                </div>
              </div>
            )}

            {/* Monatsansicht */}
            {calendarView === 'month' && (
              <div className="glass-card-master p-5">
                <div className="grid grid-cols-7 gap-1 mb-3">
                  {weekdays.map((day, i) => (
                    <div key={day} className={`text-center font-medium py-2 text-sm rounded-full ${i === 5 || i === 6 ? 'text-blue-500' : 'text-gray-500'}`}>
                      {day}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {days.map((date, i) => {
                    if (!date) return <div key={i} className="bg-white/30 rounded-xl p-2 h-28"></div>
                    const dayEvents = getEventsForDay(date)
                    const holidays = dayHolidays.get(date.toDateString()) || []
                    const weekend = isWeekend(date)
                    const isToday = new Date().toDateString() === date.toDateString()
                    return (
                      <div key={i} className={`calendar-day ${weekend ? 'calendar-day-weekend' : ''} ${isToday ? 'calendar-day-today' : ''}`}>
                        <div className={`font-semibold text-sm ${isToday ? 'text-white' : weekend ? 'text-blue-600' : holidays.length ? 'text-orange-500' : 'text-gray-700'}`}>{date.getDate()}</div>
                        {holidays.length > 0 && (
                          <div className="mt-0.5">
                            {holidays.map((h, idx) => (
                              <HolidayBadge key={idx} name={h.name} states={h.states} />
                            ))}
                          </div>
                        )}
                        <div className="space-y-0.5 mt-1">
                          {dayEvents.slice(0, 2).map(e => (
                            <div key={e.id} className={`text-[10px] p-0.5 rounded truncate ${e.is_family_event ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                              {e.title}
                            </div>
                          ))}
                          {dayEvents.length > 2 && <div className="text-[10px] text-gray-400">+{dayEvents.length - 2}</div>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Wochenansicht */}
            {calendarView === 'week' && (
              <div className="glass-card-master p-5 overflow-x-auto">
                <div className="grid grid-cols-7 gap-2 min-w-[650px]">
                  {weekDays.map((date, i) => {
                    const dayEvents = getEventsForDay(date)
                    const holidays = dayHolidays.get(date.toDateString()) || []
                    const weekend = isWeekend(date)
                    const isToday = new Date().toDateString() === date.toDateString()
                    return (
                      <div key={i} className={`glass-card-master p-2 min-h-[450px] ${weekend ? 'bg-blue-50/30' : ''} ${isToday ? 'ring-2 ring-blue-500' : ''}`}>
                        <div className={`font-bold text-center py-1 border-b mb-1 text-sm ${isToday ? 'text-blue-600' : weekend ? 'text-blue-500' : holidays.length ? 'text-orange-500' : 'text-gray-600'}`}>
                          {weekdays[i]}<br/>{date.getDate()}. {date.toLocaleDateString('de-DE', { month: 'short' })}
                        </div>
                        {holidays.length > 0 && (
                          <div className="mb-1 space-y-0.5">
                            {holidays.map((h, idx) => (
                              <HolidayBadge key={idx} name={h.name} states={h.states} />
                            ))}
                          </div>
                        )}
                        <div className="space-y-1">
                          {dayEvents.map(e => (
                            <div key={e.id} className={`text-xs p-1.5 rounded-lg ${e.is_family_event ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                              <div className="font-medium truncate">{e.title}</div>
                              <div className="text-[10px] text-gray-500 mt-0.5">{new Date(e.start_time).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</div>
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
              <div className="glass-card-master p-6">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex gap-2 items-center">
                    <button onClick={() => {
                      const newYear = selectedYear - 1
                      setSelectedYear(newYear)
                      setCurrentDate(new Date(newYear, 0, 1))
                    }} className="p-2 rounded-full bg-white/80 hover:bg-white transition">
                      <ChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <select
                      value={selectedYear}
                      onChange={(e) => {
                        const newYear = parseInt(e.target.value)
                        setSelectedYear(newYear)
                        setCurrentDate(new Date(newYear, 0, 1))
                      }}
                      className="px-4 py-2 bg-white/80 border border-gray-200 rounded-full text-gray-800 font-semibold cursor-pointer focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      {years.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                    <button onClick={() => {
                      const newYear = selectedYear + 1
                      setSelectedYear(newYear)
                      setCurrentDate(new Date(newYear, 0, 1))
                    }} className="p-2 rounded-full bg-white/80 hover:bg-white transition">
                      <ChevronRight className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {monthNames.map((monthName, monthIndex) => {
                    const monthEvents = events.filter(e => {
                      const eventDate = new Date(e.start_time)
                      return eventDate.getMonth() === monthIndex && eventDate.getFullYear() === selectedYear
                    })
                    const isCurrentMonth = new Date().getMonth() === monthIndex && new Date().getFullYear() === selectedYear
                    return (
                      <div
                        key={monthIndex}
                        onClick={() => {
                          setCurrentDate(new Date(selectedYear, monthIndex, 1))
                          setCalendarView('month')
                        }}
                        className={`glass-card-master p-4 text-center cursor-pointer transition-all hover:-translate-y-1 ${isCurrentMonth ? 'ring-2 ring-blue-500' : ''}`}
                      >
                        <h3 className={`font-semibold mb-2 ${isCurrentMonth ? 'text-blue-600' : 'text-gray-700'}`}>{monthName}</h3>
                        <p className="text-2xl font-bold text-blue-500">{new Date(selectedYear, monthIndex + 1, 0).getDate()}</p>
                        <p className="text-xs text-gray-400 mt-1">{monthEvents.length} Termine</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Listen-Tab */}
        {activeTab === 'lists' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card-master p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-purple-500" />
                To-Do Liste
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {todos.map(todo => (
                  <div key={todo.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/80 transition group">
                    <button onClick={() => toggleTodo(todo.id)} className={`w-4 h-4 rounded border-2 flex items-center justify-center ${todo.done ? 'bg-purple-500 border-purple-500' : 'border-gray-300'}`}>
                      {todo.done && <div className="w-2 h-2 rounded-sm bg-white" />}
                    </button>
                    <span className={`text-sm flex-1 ${todo.done ? 'line-through text-gray-400' : 'text-gray-700'}`}>{todo.text}</span>
                    <button onClick={() => deleteTodo(todo.id)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                  placeholder="Neue Aufgabe..."
                  className="flex-1 px-3 py-1.5 bg-white/80 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-purple-400/50 outline-none"
                />
                <button onClick={addTodo} className="px-3 py-1.5 bg-purple-500/10 text-purple-600 rounded-full text-sm hover:bg-purple-500/20 transition">+</button>
              </div>
            </div>
            
            <div className="glass-card-master p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-green-500" />
                Einkaufsliste
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {shoppingList.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-white/80 transition group">
                    <span className="text-sm text-gray-700">{item.item}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{item.quantity}x</span>
                      <button onClick={() => deleteShoppingItem(item.id)} className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addShoppingItem()}
                  placeholder="Neuer Artikel..."
                  className="flex-1 px-3 py-1.5 bg-white/80 border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-green-400/50 outline-none"
                />
                <input
                  type="number"
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(parseInt(e.target.value) || 1)}
                  className="w-14 px-2 py-1.5 bg-white/80 border border-gray-200 rounded-full text-sm text-center focus:ring-2 focus:ring-green-400/50 outline-none"
                  min="1"
                />
                <button onClick={addShoppingItem} className="px-3 py-1.5 bg-green-500/10 text-green-600 rounded-full text-sm hover:bg-green-500/20 transition">+</button>
              </div>
            </div>
          </div>
        )}

        {/* Rezepte-Tab */}
        {activeTab === 'recipes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map(recipe => (
              <div key={recipe.id} className="glass-card-master overflow-hidden group cursor-pointer">
                <div className="h-40 bg-cover bg-center group-hover:scale-105 transition duration-300" style={{ backgroundImage: `url(${recipe.image})` }} />
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Utensils className="w-3 h-3 text-orange-500" />
                    <span className="text-xs text-orange-500">{recipe.time}</span>
                  </div>
                  <h3 className="font-semibold text-gray-800 text-base mb-2">{recipe.name}</h3>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {recipe.ingredients.map((ing, i) => (
                      <span key={i} className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{ing}</span>
                    ))}
                  </div>
                  <button className="w-full py-1.5 rounded-full border border-orange-200 text-orange-600 text-sm font-medium hover:bg-orange-50 transition">
                    Rezept öffnen →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showEventForm && <EventForm userId={user.id} onEventCreated={() => { loadEvents(user.id); setShowEventForm(false); }} onClose={() => setShowEventForm(false)} />}
    </div>
  )
}