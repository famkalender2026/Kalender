'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface EventActionsProps {
  event: any
  userId: string
  onEventUpdated: () => void
  onClose: () => void
}

export default function EventActions({ event, userId, onEventUpdated, onClose }: EventActionsProps) {
  const [title, setTitle] = useState(event.title)
  const [description, setDescription] = useState(event.description || '')
  const [startDate, setStartDate] = useState(event.start_time.split('T')[0])
  const [startTime, setStartTime] = useState(event.start_time.split('T')[1].slice(0, 5))
  const [endTime, setEndTime] = useState(event.end_time ? event.end_time.split('T')[1].slice(0, 5) : '')
  const [location, setLocation] = useState(event.location || '')
  const [isFamilyEvent, setIsFamilyEvent] = useState(event.is_family_event)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const startDateTime = new Date(`${startDate}T${startTime}`)
    const endDateTime = endTime ? new Date(`${startDate}T${endTime}`) : null

    const { error } = await supabase
      .from('events')
      .update({
        title,
        description: description || null,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime?.toISOString() || null,
        location: location || null,
        is_family_event: isFamilyEvent,
      })
      .eq('id', event.id)

    if (error) {
      setError(error.message)
    } else {
      onEventUpdated()
      onClose()
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm('Termin wirklich löschen?')) return
    
    setLoading(true)
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', event.id)

    if (error) {
      setError(error.message)
    } else {
      onEventUpdated()
      onClose()
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">✏️ Termin bearbeiten</h2>
        
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-gray-800 font-semibold mb-1">Titel *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900 focus:border-blue-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-800 font-semibold mb-1">Beschreibung</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900 focus:border-blue-500 focus:outline-none"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-800 font-semibold mb-1">Datum *</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl text-gray-900"
                required
              />
            </div>
            <div>
              <label className="block text-gray-800 font-semibold mb-1">Startzeit *</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-xl text-gray-900"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-800 font-semibold mb-1">Endzeit</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900"
            />
          </div>

          <div>
            <label className="block text-gray-800 font-semibold mb-1">Ort</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900"
            />
          </div>

          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-200">
            <input
              type="checkbox"
              id="familyEvent"
              checked={isFamilyEvent}
              onChange={(e) => setIsFamilyEvent(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded"
            />
            <label htmlFor="familyEvent" className="text-gray-800 font-medium">
              👨‍👩‍👧‍👦 Familien-Termin
            </label>
          </div>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 p-2 rounded-lg">{error}</p>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex-1 bg-red-600 text-white font-semibold p-3 rounded-xl hover:bg-red-700 transition"
            >
              🗑️ Löschen
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-800 font-semibold p-3 rounded-xl hover:bg-gray-300 transition"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white font-semibold p-3 rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Speichern...' : '💾 Speichern'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}