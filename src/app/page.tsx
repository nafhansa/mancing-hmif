'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const ADMIN_NIM = '18224027'

export default function LoginPage() {
  const [nim, setNim] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!nim.trim()) {
      setError('Masukkan NIM Anda!')
      return
    }

    sessionStorage.setItem('nim', nim.trim())
    
    if (nim.trim() === ADMIN_NIM) {
      router.push('/admin')
    } else {
      router.push('/user')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">
            HMIF Mancing Bukber Games
          </h1>
        </div>

        <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-white font-medium mb-2">
                NIM Anda
              </label>
              <input
                type="text"
                value={nim}
                onChange={(e) => {
                  setNim(e.target.value)
                  setError('')
                }}
                className="w-full px-5 py-4 bg-white/10 border border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 text-white text-lg placeholder-white/40 transition"
                placeholder="Masukkan NIM"
                autoFocus
              />
            </div>

            {error && (
              <div className="text-red-300 text-sm bg-red-500/20 p-3 rounded-lg border border-red-400/30">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 rounded-xl font-bold text-lg hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg"
            >
              Masuk
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}