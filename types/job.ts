export interface Job {
  id: string
  title: string
  company: string
  location: string
  description: string
  url: string
  source: string
  tags: string[]
  is_remote: boolean
  posted_date: string | null
  score: number
  salary?: string
  job_type?: string // full-time, part-time, contract
}

export type SwipeDecision = 'accepted' | 'rejected'

export interface JobDecision {
  job: Job
  decision: SwipeDecision
  applied: boolean
  timestamp: string
}

export type StatusFilter = 'unseen' | 'accepted' | 'rejected' | 'all'

export interface FilterState {
  location: string
  jobType: string
  source: string
  isRemote: boolean | null
  minScore: number
  sortBy: 'score' | 'date' | 'salary'
  status: StatusFilter
}
