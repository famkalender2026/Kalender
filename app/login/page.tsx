'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  const handleLogin = async () => {
    setLoading(true)
    setMessage('')
    
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    
    if (error) {
      setMessage(error.message)
      setLoading(false)
    } else {
      router.push('/')
    }
  }

  const handleSignUp = async () => {
    setLoading(true)
    setMessage('')
    
    const { error, data } = await supabase.auth.signUp({ email, password })
    
    if (error) {
      setMessage(error.message)
      setLoading(false)
    } else if (data.user) {
      const name = email.split('@')[0]
      await supabase.from('profiles').insert({ id: data.user.id, name, email }).catch(() => {})
      setMessage('✅ Bestätigungs-E-Mail gesendet! Bitte E-Mail bestätigen.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-4">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-md p-8 transform transition-all duration-300 hover:shadow-3xl border border-white/50">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">📅</div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Familienkalender
          </h1>
          <p className="text-gray-500 mt-2">Melde dich an oder erstelle einen Account</p>
        </div>
        
        {message && (
          <div className={`p-3 rounded-xl mb-4 text-center text-sm ${message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
            {message}
          </div>
        )}
        
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-1">E-Mail</label>
            <input
              type="email"
              placeholder="deine@email.de"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
              disabled={loading}
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-1">Passwort</label>
            <input
              type="password"
              placeholder="mindestens 6 Zeichen"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all"
              disabled={loading}
            />
          </div>
          
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleLogin}
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              {loading ? 'Wird geladen...' : '🔐 Anmelden'}
            </button>
            <button
              onClick={handleSignUp}
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              📝 Registrieren
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}