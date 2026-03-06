import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'
import { VotingSession, Team } from '@/types'

const SESSIONS_COLLECTION = 'votingSessions'

export const createVotingSession = async (
  name: string,
  team1Name: string,
  team2Name: string
): Promise<string> => {
  const teams: Team[] = [
    { id: crypto.randomUUID(), name: team1Name, votes: 0 },
    { id: crypto.randomUUID(), name: team2Name, votes: 0 },
  ]

  const docRef = await addDoc(collection(db, SESSIONS_COLLECTION), {
    name,
    teams,
    isActive: true,
    voters: [],
    createdAt: serverTimestamp(),
  })

  return docRef.id
}

export const updateVotingSession = async (
  sessionId: string,
  data: Partial<VotingSession>
): Promise<void> => {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId)
  await updateDoc(docRef, data)
}

export const deleteVotingSession = async (sessionId: string): Promise<void> => {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId)
  await deleteDoc(docRef)
}

export const toggleSessionStatus = async (
  sessionId: string,
  isActive: boolean
): Promise<void> => {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId)
  await updateDoc(docRef, { isActive })
}

export const getVotingSessions = async (): Promise<VotingSession[]> => {
  const q = query(
    collection(db, SESSIONS_COLLECTION),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      name: data.name,
      teams: data.teams,
      isActive: data.isActive,
      voters: data.voters || [],
      createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
    }
  })
}

export const subscribeToVotingSession = (
  sessionId: string,
  callback: (session: VotingSession | null) => void
) => {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId)

  return onSnapshot(docRef, (doc) => {
    if (doc.exists()) {
      const data = doc.data()
      callback({
        id: doc.id,
        name: data.name,
        teams: data.teams,
        isActive: data.isActive,
        voters: data.voters || [],
        createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
      })
    } else {
      callback(null)
    }
  })
}

export const subscribeToActiveSessions = (
  callback: (sessions: VotingSession[]) => void
) => {
  const q = query(
    collection(db, SESSIONS_COLLECTION),
    orderBy('createdAt', 'desc')
  )

  return onSnapshot(q, (snapshot) => {
    const sessions = snapshot.docs.map((doc) => {
      const data = doc.data()
      return {
        id: doc.id,
        name: data.name,
        teams: data.teams,
        isActive: data.isActive,
        voters: data.voters || [],
        createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
      }
    })
    callback(sessions)
  })
}

export const submitVote = async (
  sessionId: string,
  teamId: string,
  nim: string
): Promise<{ success: boolean; message: string }> => {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId)
  const docSnap = await getDoc(docRef)

  if (!docSnap.exists()) {
    return { success: false, message: 'Sesi voting tidak ditemukan' }
  }

  const data = docSnap.data()

  if (!data.isActive) {
    return { success: false, message: 'Sesi voting sudah ditutup' }
  }

  if (data.voters && data.voters.includes(nim)) {
    return { success: false, message: 'Anda sudah memberikan suara' }
  }

  const updatedTeams = data.teams.map((team: Team) => {
    if (team.id === teamId) {
      return { ...team, votes: team.votes + 1 }
    }
    return team
  })

  const updatedVoters = [...(data.voters || []), nim]

  await updateDoc(docRef, {
    teams: updatedTeams,
    voters: updatedVoters,
  })

  return { success: true, message: 'Suara berhasil dikirim' }
}

export const hasVoted = async (
  sessionId: string,
  nim: string
): Promise<boolean> => {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId)
  const docSnap = await getDoc(docRef)

  if (!docSnap.exists()) {
    return false
  }

  const data = docSnap.data()
  return data.voters && data.voters.includes(nim)
}

export const resetSessionVotes = async (sessionId: string): Promise<void> => {
  const docRef = doc(db, SESSIONS_COLLECTION, sessionId)
  const docSnap = await getDoc(docRef)

  if (!docSnap.exists()) return

  const data = docSnap.data()
  const resetTeams = data.teams.map((team: Team) => ({
    ...team,
    votes: 0,
  }))

  await updateDoc(docRef, {
    teams: resetTeams,
    voters: [],
  })
}