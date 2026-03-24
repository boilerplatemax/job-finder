'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { Job, JobDecision, FilterState, SwipeDecision } from '@/types/job'
import {
  fetchJobs as apiFetchJobs,
  postFeedback,
  fetchPreferences,
  fetchDecisions,
  markApplied as apiMarkApplied,
} from '@/lib/api'
import { computePreferenceModifier, PreferenceData } from '@/lib/preferences'
import { isSupabaseConfigured } from '@/lib/supabase'

interface JobStore {
  jobs: Job[]
  accepted: JobDecision[]
  rejected: JobDecision[]
  loading: boolean
  filter: FilterState
  swipeRight: (job: Job) => void
  swipeLeft: (job: Job) => void
  undoLast: () => void
  markApplied: (id: string) => void
  restoreJob: (id: string) => void
  loadJobs: () => Promise<void>
  setFilter: (key: keyof FilterState, value: FilterState[keyof FilterState]) => void
}

const defaultFilter: FilterState = {
  location: '',
  jobType: '',
  source: '',
  isRemote: null,
  minScore: 0,
  sortBy: 'score',
  status: 'unseen',
}

export const useJobStore = create<JobStore>()(
  persist(
    (set, get) => ({
      jobs: [],
      accepted: [],
      rejected: [],
      loading: false,
      filter: defaultFilter,

      swipeRight: (job: Job) => {
        const { accepted, rejected } = get()
        if (accepted.some((d) => d.job.id === job.id) || rejected.some((d) => d.job.id === job.id)) {
          return
        }
        const decision: JobDecision = {
          job,
          decision: 'accepted' as SwipeDecision,
          applied: false,
          timestamp: new Date().toISOString(),
        }
        set((state) => ({
          accepted: [...state.accepted, decision],
        }))
        postFeedback(job.id, 'accepted', job)
      },

      swipeLeft: (job: Job) => {
        const { accepted, rejected } = get()
        if (accepted.some((d) => d.job.id === job.id) || rejected.some((d) => d.job.id === job.id)) {
          return
        }
        const decision: JobDecision = {
          job,
          decision: 'rejected' as SwipeDecision,
          applied: false,
          timestamp: new Date().toISOString(),
        }
        set((state) => ({
          rejected: [...state.rejected, decision],
        }))
        postFeedback(job.id, 'rejected', job)
      },

      undoLast: () => {
        const { accepted, rejected } = get()
        const lastAccepted = accepted[accepted.length - 1]
        const lastRejected = rejected[rejected.length - 1]

        if (lastAccepted && lastRejected) {
          const accTime = new Date(lastAccepted.timestamp).getTime()
          const rejTime = new Date(lastRejected.timestamp).getTime()
          if (accTime > rejTime) {
            set({ accepted: accepted.slice(0, -1) })
          } else {
            set({ rejected: rejected.slice(0, -1) })
          }
        } else if (lastAccepted) {
          set({ accepted: accepted.slice(0, -1) })
        } else if (lastRejected) {
          set({ rejected: rejected.slice(0, -1) })
        }
      },

      markApplied: (id: string) => {
        set((state) => ({
          accepted: state.accepted.map((d) =>
            d.job.id === id ? { ...d, applied: true } : d
          ),
        }))
        apiMarkApplied(id)
      },

      restoreJob: (id: string) => {
        set((state) => ({
          rejected: state.rejected.filter((d) => d.job.id !== id),
        }))
      },

      loadJobs: async () => {
        set({ loading: true })
        try {
          const jobs = await apiFetchJobs()

          // Try to apply preference modifiers
          let adjustedJobs = jobs
          try {
            const prefsData = await fetchPreferences()
            const prefs = prefsData as unknown as PreferenceData
            if (prefs && prefs.total) {
              adjustedJobs = jobs.map((job) => {
                const modifier = computePreferenceModifier(job, prefs)
                return modifier !== 0
                  ? { ...job, score: Math.max(0, Math.round((job.score + modifier) * 10) / 10) }
                  : job
              })
            }
          } catch {}

          // Load decisions from Supabase if configured
          if (isSupabaseConfigured()) {
            try {
              const decisions = await fetchDecisions()
              const jobMap = new Map(adjustedJobs.map((j) => [j.id, j]))
              const accepted: JobDecision[] = []
              const rejected: JobDecision[] = []

              for (const d of decisions) {
                const job = jobMap.get(d.job_id)
                if (!job) continue
                const entry: JobDecision = {
                  job,
                  decision: d.decision as SwipeDecision,
                  applied: d.applied,
                  timestamp: d.created_at,
                }
                if (d.decision === 'accepted') accepted.push(entry)
                else rejected.push(entry)
              }

              set({ jobs: adjustedJobs, accepted, rejected, loading: false })
              return
            } catch {}
          }

          set({ jobs: adjustedJobs, loading: false })
        } catch {
          set({ loading: false })
        }
      },

      setFilter: (key, value) => {
        set((state) => ({
          filter: { ...state.filter, [key]: value },
        }))
      },
    }),
    {
      name: 'openclaw-job-store',
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') return localStorage
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        }
      }),
      // Only persist locally if Supabase is NOT configured
      partialize: (state) => {
        if (typeof window !== 'undefined' && isSupabaseConfigured()) {
          return {} // Supabase is the source of truth
        }
        return {
          accepted: state.accepted,
          rejected: state.rejected,
        }
      },
    }
  )
)
