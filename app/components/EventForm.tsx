'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface EventFormProps {
  userId: string
  onEventCreated: () => void
  onClose: () => void
}

export default function EventForm({ userId, onEventCreated, onClose }: EventFormProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [location, setLocation] = useState('')
  const [isFamilyEvent, setIsFamilyEvent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const startDateTime = new Date(`${startDate}T${startTime}`)

    const { error } = await supabase.from('events').insert({
      user_id: userId,
      title,
      description: description || null,
      start_time: startDateTime.toISOString(),
      location: location || null,
      is_family_event: isFamilyEvent,
    })

    if (error) {
      setError(error.message)
    } else {
      onEventCreated()
      onClose()
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 animate-in zoom-in-95">
        <div className="p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              📅 Neuer Termin
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
            >
              ✕
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-1">Titel *</label>
              <input
                type="text"
                placeholder="z.B. Arzttermin, Geburtstag"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
                required
              />
            </div>
            
            <div>
              <label className="block text-gray-700 font-medium mb-1">Beschreibung</label>
              <textarea
                placeholder="Optionale Details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
                rows={2}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-700 font-medium mb-1">Datum *</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-1">Uhrzeit *</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-gray-700 font-medium mb-1">Ort</label>
              <input
                type="text"
                placeholder="z.B. Zuhause, Arztpraxis"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
              <input
                type="checkbox"
                id="familyEvent"
                checked={isFamilyEvent}
                onChange={(e) => setIsFamilyEvent(e.target.checked)}
                className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
              />
              <label htmlFor="familyEvent" className="text-gray-700 font-medium cursor-pointer">
                👨‍👩‍👧‍👦 Familien-Termin
              </label>
              <span className="text-xs text-gray-500 ml-auto">Alle sehen diesen Termin</span>
            </div>
            
            {error && (
              <p className="text-red-500 text-sm bg-red-50 p-2 rounded-lg">{error}</p>
            )}
            
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-all duration-200"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
              >
                {loading ? 'Speichern...' : '✨ Termin speichern'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}