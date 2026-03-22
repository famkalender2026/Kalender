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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-96">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">📅</div>
          <h1 className="text-2xl font-bold text-gray-800">Familienkalender</h1>
          <p className="text-gray-500 text-sm mt-1">Melde dich an oder erstelle einen Account</p>
        </div>
        
        {message && (
          <div className={`p-2 rounded-lg mb-4 text-center text-sm ${
            message.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
          }`}>
            {message}
          </div>
        )}
        
        <div className="space-y-3">
          <input
            type="email"
            placeholder="E-Mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            disabled={loading}
          />
          
          <input
            type="password"
            placeholder="Passwort"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            disabled={loading}
          />
          
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleLogin}
              disabled={loading}
              className="flex-1 py-2.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition"
            >
              {loading ? 'Wird geladen...' : 'Anmelden'}
            </button>
            <button
              onClick={handleSignUp}
              disabled={loading}
              className="flex-1 py-2.5 bg-white border-2 border-indigo-600 text-indigo-600 font-medium rounded-xl hover:bg-indigo-50 transition"
            >
              Registrieren
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}