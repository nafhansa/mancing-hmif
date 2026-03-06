export interface Team {
  id: string
  name: string
  votes: number
}

export interface VotingSession {
  id: string
  name: string
  teams: Team[]
  isActive: boolean
  createdAt: Date
  voters: string[]
}

export interface VoteData {
  sessionId: string
  teamId: string
  nim: string
}