'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        router.push('/login')
      } else {
        setUser(session.user)
        
        // Profil laden
        const { data } = await supabase
          .from('profiles')
          .select('name')
          .eq('id', session.user.id)
          .single()
        
        if (data) {
          setName(data.name)
        } else {
          // Wenn kein Profil existiert, Name aus E-Mail setzen
          const defaultName = session.user.email?.split('@')[0] || ''
          setName(defaultName)
        }
      }
    })
  }, [])

  const handleSave = async () => {
    if (!user) return
    setLoading(true)
    setMessage('')

    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        name: name,
        email: user.email,
      })

    if (error) {
      setMessage('Fehler: ' + error.message)
    } else {
      setMessage('✅ Name gespeichert!')
      setTimeout(() => setMessage(''), 3000)
    }
    setLoading(false)
  }

  if (!user) {
    return <div className="p-8 text-center">Laden...</div>
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Mein Profil</h1>
          <button
            onClick={() => router.push('/')}
            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
          >
            ← Zurück zum Kalender
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Profil-Einstellungen</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-gray-800 font-semibold mb-1">Dein Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 border border-gray-400 rounded-lg text-gray-900 bg-white focus:border-blue-500 focus:outline-none"
                placeholder="z.B. Arina, Eugen, Oma..."
              />
              <p className="text-sm text-gray-500 mt-1">
                Dieser Name wird im Familienkalender angezeigt.
              </p>
            </div>

            <div>
              <label className="block text-gray-800 font-semibold mb-1">E-Mail</label>
              <input
                type="email"
                value={user.email || ''}
                disabled
                className="w-full p-3 border border-gray-300 rounded-lg text-gray-500 bg-gray-100"
              />
              <p className="text-sm text-gray-500 mt-1">
                Die E-Mail kann nicht geändert werden.
              </p>
            </div>

            <button
              onClick={handleSave}
              disabled={loading}
              className="w-full bg-blue-600 text-white font-semibold p-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Speichern...' : '💾 Name speichern'}
            </button>

            {message && (
              <p className={`text-center text-sm p-2 rounded-lg ${
                message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'
              }`}>
                {message}
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}