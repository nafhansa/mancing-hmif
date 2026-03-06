'use client'

import { useState, useEffect, use } from 'react'
import {
  subscribeToVotingSession,
  submitVote,
  hasVoted,
} from '@/lib/firestore'
import { VotingSession } from '@/types'
import { useRouter } from 'next/navigation'

export default function VotingPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)
  const [session, setSession] = useState<VotingSession | null>(null)
  const [nim, setNim] = useState('')
  const [voted, setVoted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [votingFor, setVotingFor] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const storedNim = sessionStorage.getItem('nim')
    if (!storedNim) {
      router.push('/')
      return
    }
    setNim(storedNim)

    const checkVoted = async () => {
      const alreadyVoted = await hasVoted(resolvedParams.id, storedNim)
      if (alreadyVoted) {
        setVoted(true)
      }
    }
    checkVoted()

    const unsubscribe = subscribeToVotingSession(resolvedParams.id, (data) => {
      setSession(data)
    })

    return () => unsubscribe()
  }, [resolvedParams.id, router])

  const handleVote = async (teamId: string) => {
    if (voted || !session) return

    setVotingFor(teamId)
    setLoading(true)

    try {
      const result = await submitVote(session.id, teamId, nim)
      if (result.success) {
        setVoted(true)
      } else {
        alert(result.message)
      }
    } catch {
      alert('Terjadi kesalahan saat mengirim suara')
    }

    setLoading(false)
    setVotingFor(null)
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Loading...</div>
      </div>
    )
  }

  const totalVotes = session.teams.reduce((acc, team) => acc + team.votes, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-green-800 to-teal-900 p-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-emerald-200/60 mb-1">Kamu login sebagai</p>
          <p className="text-2xl font-bold text-white">{nim}</p>
        </div>

        <h1 className="text-3xl font-extrabold text-white text-center mb-8 tracking-tight">
          {session.name}
        </h1>

        {!session.isActive ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 text-center border border-white/20">
            <div className="text-6xl mb-4">🔒</div>
            <p className="text-xl text-emerald-200/80">
              Sesi voting sudah ditutup
            </p>
          </div>
        ) : voted ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Terima kasih, PIPS!
              </h2>
            </div>

            <h3 className="text-lg font-semibold text-emerald-200/80 mb-4 text-center">
              Realtime Voting
            </h3>

            <div className="space-y-4">
              {session.teams.map((team) => {
                const percentage = totalVotes > 0 ? (team.votes / totalVotes) * 100 : 0
                return (
                  <div key={team.id} className="space-y-2">
                    <div className="flex justify-between text-white">
                      <span className="font-medium">{team.name}</span>
                      <span className="text-emerald-200/80">
                        {team.votes} suara ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-700 ease-out rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-6 text-center text-emerald-200/60">
              Total suara: {totalVotes}
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {session.teams.map((team) => (
              <button
                key={team.id}
                onClick={() => handleVote(team.id)}
                disabled={loading}
                className={`group bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 text-center transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 border ${
                  votingFor === team.id 
                    ? 'border-amber-400 ring-2 ring-amber-400/50' 
                    : 'border-white/20 hover:border-white/40'
                }`}
              >
                <div className="mb-4">
                  <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-white/20 transition">
                    <span className="text-3xl">🗳️</span>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {team.name}
                </h3>
                {loading && votingFor === team.id ? (
                  <div className="text-amber-400 font-medium animate-pulse">
                    Memproses...
                  </div>
                ) : (
                  <div className="text-emerald-200/50 group-hover:text-emerald-200/80 transition">
                    Tap untuk memilih
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <button
            onClick={() => router.push('/user')}
            className="text-emerald-200/50 hover:text-white transition text-sm"
          >
            ← Kembali ke dashboard
          </button>
        </div>
      </div>
    </div>
  )
}