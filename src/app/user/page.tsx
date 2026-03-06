'use client'

import { useState, useEffect } from 'react'
import { subscribeToActiveSessions } from '@/lib/firestore'
import { VotingSession } from '@/types'
import { useRouter } from 'next/navigation'
import { UsersIcon, ChartIcon } from '@/components/Icons'

export default function UserPage() {
  const [nim, setNim] = useState('')
  const [sessions, setSessions] = useState<VotingSession[]>([])
  const [selectedSession, setSelectedSession] = useState<string>('')
  const [error, setError] = useState('')
  const router = useRouter()

  useEffect(() => {
    const storedNim = sessionStorage.getItem('nim')
    if (!storedNim) {
      router.push('/')
      return
    }
    setNim(storedNim)

    const unsubscribe = subscribeToActiveSessions((updatedSessions) => {
      setSessions(updatedSessions)
      const activeSessions = updatedSessions.filter((s) => s.isActive)
      if (activeSessions.length === 1 && !selectedSession) {
        setSelectedSession(activeSessions[0].id)
      }
    })
    return () => unsubscribe()
  }, [selectedSession, router])

  const handleVote = () => {
    setError('')
    
    if (!selectedSession) {
      setError('Pilih sesi voting!')
      return
    }
    
    router.push(`/voting/${selectedSession}`)
  }

  const handleLogout = () => {
    sessionStorage.removeItem('nim')
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Pilih Sesi</h1>
            <p className="text-emerald-200/60 mt-1">NIM: {nim}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition text-sm"
          >
            Keluar
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20 text-center">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-emerald-200/60 text-lg">
              Belum ada sesi voting
            </p>
            <p className="text-emerald-200/40 text-sm mt-2">
              Silakan hubungi admin
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => {
              const totalVotes = session.teams.reduce((acc, t) => acc + t.votes, 0)
              const maxVotes = Math.max(...session.teams.map(t => t.votes))
              const isClickable = session.isActive && selectedSession !== session.id
              
              return (
                <div
                  key={session.id}
                  onClick={() => session.isActive && setSelectedSession(session.id)}
                  className={`bg-white/10 backdrop-blur-lg rounded-2xl border p-6 transition-all ${
                    !session.isActive 
                      ? 'border-white/10 opacity-60 cursor-not-allowed'
                      : selectedSession === session.id
                        ? 'border-amber-400 ring-2 ring-amber-400/30 cursor-pointer'
                        : 'border-white/20 hover:border-white/40 cursor-pointer'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-white">
                        {session.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          session.isActive
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {session.isActive ? 'Aktif' : 'Ditutup'}
                      </span>
                    </div>
                    {selectedSession === session.id && session.isActive && (
                      <div className="w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4 text-sm text-amber-400 mb-4">
                    <span className="flex items-center gap-1">
                      <UsersIcon className="w-4 h-4" />
                      {session.voters.length} pemilih
                    </span>
                    <span className="flex items-center gap-1">
                      <ChartIcon className="w-4 h-4" />
                      {totalVotes} suara
                    </span>
                  </div>

                  <div className="space-y-3">
                    {session.teams.map((team) => {
                      const percentage = totalVotes > 0 ? (team.votes / totalVotes) * 100 : 0
                      const isLeading = team.votes === maxVotes && maxVotes > 0
                      
                      return (
                        <div key={team.id}>
                          <div className="flex justify-between items-center mb-1">
                            <div className="flex items-center gap-2">
                              <span className="text-white font-medium">{team.name}</span>
                              {isLeading && (
                                <span className="text-xs text-amber-400">★ Unggul</span>
                              )}
                            </div>
                            <span className="text-amber-400 font-bold">{team.votes}</span>
                          </div>
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-500 rounded-full ${
                                isLeading
                                  ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                                  : 'bg-emerald-500/60'
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {!session.isActive && (
                    <p className="text-red-300/60 text-sm mt-4 text-center">
                      Voting sudah ditutup
                    </p>
                  )}
                </div>
              )
            })}

            {error && (
              <div className="text-red-300 text-sm bg-red-500/20 p-3 rounded-lg border border-red-400/30">
                {error}
              </div>
            )}

            <button
              onClick={handleVote}
              disabled={!selectedSession}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 rounded-xl font-bold text-lg hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg mt-4"
            >
              Mulai Voting
            </button>
          </div>
        )}
      </div>
    </div>
  )
}