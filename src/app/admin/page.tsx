'use client'

import { useState, useEffect } from 'react'
import {
  createVotingSession,
  toggleSessionStatus,
  deleteVotingSession,
  resetSessionVotes,
  subscribeToActiveSessions,
} from '@/lib/firestore'
import { VotingSession } from '@/types'
import { UsersIcon, ChartIcon } from '@/components/Icons'

export default function AdminPage() {
  const [sessions, setSessions] = useState<VotingSession[]>([])
  const [sessionName, setSessionName] = useState('')
  const [team1Name, setTeam1Name] = useState('')
  const [team2Name, setTeam2Name] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'create' | 'manage'>('create')

  useEffect(() => {
    const unsubscribe = subscribeToActiveSessions((updatedSessions) => {
      setSessions(updatedSessions)
    })
    return () => unsubscribe()
  }, [])

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sessionName || !team1Name || !team2Name) {
      alert('Semua field harus diisi!')
      return
    }

    setLoading(true)
    try {
      await createVotingSession(sessionName, team1Name, team2Name)
      setSessionName('')
      setTeam1Name('')
      setTeam2Name('')
      alert('Sesi voting berhasil dibuat!')
    } catch {
      alert('Gagal membuat sesi voting')
    }
    setLoading(false)
  }

  const handleToggleStatus = async (sessionId: string, currentStatus: boolean) => {
    try {
      await toggleSessionStatus(sessionId, !currentStatus)
    } catch {
      alert('Gagal mengubah status sesi')
    }
  }

  const handleDeleteSession = async (sessionId: string) => {
    if (confirm('Yakin ingin menghapus sesi ini?')) {
      try {
        await deleteVotingSession(sessionId)
      } catch {
        alert('Gagal menghapus sesi')
      }
    }
  }

  const handleResetVotes = async (sessionId: string) => {
    if (confirm('Yakin ingin mereset semua suara? Data tidak dapat dikembalikan.')) {
      try {
        await resetSessionVotes(sessionId)
        alert('Suara berhasil direset')
      } catch {
        alert('Gagal mereset suara')
      }
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('nim')
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white">Admin Dashboard</h1>
            <p className="text-emerald-300/60">Kelola sesi voting</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition text-sm"
          >
            Keluar
          </button>
        </div>

        <div className="flex gap-2 mb-6 bg-slate-800/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('create')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              activeTab === 'create'
                ? 'bg-amber-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Buat Sesi
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              activeTab === 'manage'
                ? 'bg-amber-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Kelola Sesi
          </button>
        </div>

        {activeTab === 'create' && (
          <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-700 p-6">
            <h2 className="text-xl font-semibold text-white mb-6">
              Buat Sesi Voting Baru
            </h2>
            <form onSubmit={handleCreateSession} className="space-y-5">
              <div>
                <label className="block text-emerald-200 mb-2 text-sm font-medium">
                  Nama Sesi
                </label>
                <input
                  type="text"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 text-white placeholder-slate-500"
                  placeholder="Contoh: Voting Ketua BEM 2024"
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-emerald-200 mb-2 text-sm font-medium">
                    Tim 1
                  </label>
                  <input
                    type="text"
                    value={team1Name}
                    onChange={(e) => setTeam1Name(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 text-white placeholder-slate-500"
                    placeholder="Nama tim pertama"
                  />
                </div>
                <div>
                  <label className="block text-emerald-200 mb-2 text-sm font-medium">
                    Tim 2
                  </label>
                  <input
                    type="text"
                    value={team2Name}
                    onChange={(e) => setTeam2Name(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 text-white placeholder-slate-500"
                    placeholder="Nama tim kedua"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-xl font-bold hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-50"
              >
                {loading ? 'Menyimpan...' : 'Buat Sesi Voting'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="space-y-4">
            {sessions.length === 0 ? (
              <div className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-700 p-12 text-center">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-emerald-300/60">Belum ada sesi voting</p>
              </div>
            ) : (
              sessions.map((session) => {
                const totalVotes = session.teams.reduce((acc, t) => acc + t.votes, 0)
                const maxVotes = Math.max(...session.teams.map(t => t.votes))
                
                return (
                  <div
                    key={session.id}
                    className="bg-slate-800/50 backdrop-blur-lg rounded-2xl border border-slate-700 p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {session.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-2">
                          <span
                            className={`inline-block w-2 h-2 rounded-full ${
                              session.isActive ? 'bg-emerald-400' : 'bg-red-400'
                            }`}
                          />
                          <span
                            className={`text-sm ${
                              session.isActive ? 'text-emerald-400' : 'text-red-400'
                            }`}
                          >
                            {session.isActive ? 'Aktif' : 'Ditutup'}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleToggleStatus(session.id, session.isActive)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                            session.isActive
                              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                              : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30'
                          }`}
                        >
                          {session.isActive ? 'Tutup Voting' : 'Buka Voting'}
                        </button>
                        <button
                          onClick={() => handleResetVotes(session.id)}
                          className="px-4 py-2 bg-orange-500/20 text-orange-400 rounded-lg text-sm font-medium hover:bg-orange-500/30 transition"
                        >
                          Reset
                        </button>
                        <button
                          onClick={() => handleDeleteSession(session.id)}
                          className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/30 transition"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {session.teams.map((team) => {
                        const percentage = totalVotes > 0 ? (team.votes / totalVotes) * 100 : 0
                        const isLeading = team.votes === maxVotes && maxVotes > 0
                        
                        return (
                          <div key={team.id}>
                            <div className="flex justify-between items-center mb-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-white">{team.name}</span>
                                {isLeading && (
                                  <span className="text-xs text-amber-400">★ Unggul</span>
                                )}
                              </div>
                              <span className="text-amber-400 font-bold">{team.votes}</span>
                            </div>
                            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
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

                    <div className="mt-4 flex items-center gap-4 text-sm text-amber-400">
                      <span className="flex items-center gap-1">
                        <UsersIcon className="w-4 h-4" />
                        {session.voters.length} pemilih
                      </span>
                      <span className="flex items-center gap-1">
                        <ChartIcon className="w-4 h-4" />
                        {totalVotes} suara
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>
    </div>
  )
}