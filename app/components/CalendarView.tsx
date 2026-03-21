'use client'

import { useState } from 'react'
import { getHoliday, STATES } from '@/lib/holidays'

interface CalendarViewProps {
  events: any[]
  profiles: Record<string, string>
  currentUser: any
  selectedStates: string[]
  onStateChange: (states: string[]) => void
}

export default function CalendarView({ events, profiles, currentUser, selectedStates, onStateChange }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<'month' | 'week' | 'day'>('month')
  const [showStateSelector, setShowStateSelector] = useState(false)

  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth()
  
  // Monatsansicht: Tage im Monat
  const getDaysInMonth = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startWeekday = firstDay.getDay()
    
    const days = []
    // Leere Tage am Anfang
    for (let i = 0; i < (startWeekday === 0 ? 6 : startWeekday - 1); i++) {
      days.push(null)
    }
    // Tage im Monat
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }
    return days
  }

  const days = getDaysInMonth(currentYear, currentMonth)
  const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

  // Termine für einen bestimmten Tag finden
  const getEventsForDay = (date: Date) => {
    if (!date) return []
    return events.filter(event => {
      const eventDate = new Date(event.start_time)
      return eventDate.toDateString() === date.toDateString()
    })
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1))
  }

  const prevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1))
  }

  const toggleState = (stateCode: string) => {
    if (selectedStates.includes(stateCode)) {
      onStateChange(selectedStates.filter(s => s !== stateCode))
    } else {
      onStateChange([...selectedStates, stateCode])
    }
  }

  return (
    <div>
      {/* Kalender-Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <button
            onClick={prevMonth}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
          >
            ←
          </button>
          <h2 className="text-xl font-bold">
            {currentDate.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
          </h2>
          <button
            onClick={nextMonth}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
          >
            →
          </button>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setView('month')}
            className={`px-3 py-1 rounded ${view === 'month' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Monat
          </button>
          <button
            onClick={() => setView('week')}
            className={`px-3 py-1 rounded ${view === 'week' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Woche
          </button>
          <button
            onClick={() => setView('day')}
            className={`px-3 py-1 rounded ${view === 'day' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Tag
          </button>
          <div className="relative">
            <button
              onClick={() => setShowStateSelector(!showStateSelector)}
              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
            >
              🗺️ Feiertage
            </button>
            {showStateSelector && (
              <div className="absolute right-0 mt-2 bg-white border rounded-lg shadow-lg p-3 z-10 w-48">
                <h3 className="font-bold mb-2">Bundesländer:</h3>
                {STATES.map(state => (
                  <label key={state.code} className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      checked={selectedStates.includes(state.code)}
                      onChange={() => toggleState(state.code)}
                      className="w-4 h-4"
                    />
                    <span>{state.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Monatsansicht */}
      {view === 'month' && (
        <div className="grid grid-cols-7 gap-1">
          {weekdays.map(day => (
            <div key={day} className="text-center font-bold py-2 bg-gray-100 rounded">
              {day}
            </div>
          ))}
          {days.map((date, index) => {
            if (!date) {
              return <div key={index} className="bg-gray-50 rounded p-2 h-32"></div>
            }
            const dayEvents = getEventsForDay(date)
            const holiday = getHoliday(date, selectedStates)
            
            return (
              <div
                key={index}
                className={`border rounded p-2 h-32 overflow-y-auto ${
                  holiday ? 'bg-red-50 border-red-300' : 'bg-white'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className={`font-semibold ${holiday ? 'text-red-600' : ''}`}>
                    {date.getDate()}
                  </span>
                  {holiday && (
                    <span className="text-xs text-red-600 font-medium">
                      {holiday.name} ({STATES.find(s => s.code === holiday.state)?.name})
                    </span>
                  )}
                </div>
                <div className="mt-1 space-y-1">
                  {dayEvents.slice(0, 2).map(event => (
                    <div
                      key={event.id}
                      className={`text-xs p-1 rounded truncate ${
                        event.is_family_event ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'
                      }`}
                      title={event.title}
                    >
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-xs text-gray-500">+{dayEvents.length - 2} mehr</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Wochenansicht */}
      {view === 'week' && (
        <div className="space-y-2">
          {/* Wochenansicht wird vereinfacht dargestellt */}
          <p className="text-center text-gray-500">Wochenansicht kommt bald...</p>
        </div>
      )}

      {/* Tagesansicht */}
      {view === 'day' && (
        <div className="space-y-2">
          <p className="text-center text-gray-500">Tagesansicht kommt bald...</p>
        </div>
      )}
    </div>
  )
}