'use client'

import { useEffect, useMemo, useState } from 'react'
import { useJobStore } from '@/store/jobStore'
import FilterBar from '@/components/FilterBar'
import JobGrid from '@/components/JobGrid'
import { Job } from '@/types/job'

export default function ExplorePage() {
  const jobs = useJobStore((s) => s.jobs)
  const filter = useJobStore((s) => s.filter)
  const loadJobs = useJobStore((s) => s.loadJobs)
  const loading = useJobStore((s) => s.loading)
  const accepted = useJobStore((s) => s.accepted)
  const rejected = useJobStore((s) => s.rejected)

  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (jobs.length === 0) {
      loadJobs()
    }
  }, [jobs.length, loadJobs])

  const acceptedIds = useMemo(() => new Set(accepted.map((d) => d.job.id)), [accepted])
  const appliedIds = useMemo(
    () => new Set(accepted.filter((d) => d.applied).map((d) => d.job.id)),
    [accepted]
  )

  const rejectedIds = useMemo(() => new Set(rejected.map((d) => d.job.id)), [rejected])

  const filteredJobs = useMemo(() => {
    let result: Job[] = [...jobs]

    // Status filter (default: hide accepted & rejected)
    if (filter.status === 'unseen') {
      result = result.filter((j) => !acceptedIds.has(j.id) && !rejectedIds.has(j.id))
    } else if (filter.status === 'accepted') {
      result = result.filter((j) => acceptedIds.has(j.id))
    } else if (filter.status === 'rejected') {
      result = result.filter((j) => rejectedIds.has(j.id))
    }
    // 'all' shows everything

    if (filter.location) {
      result = result.filter((j) => j.location === filter.location)
    }
    if (filter.jobType) {
      result = result.filter((j) => j.job_type === filter.jobType)
    }
    if (filter.source) {
      result = result.filter((j) => j.source === filter.source)
    }
    if (filter.isRemote !== null) {
      result = result.filter((j) => j.is_remote === filter.isRemote)
    }
    if (filter.minScore > 0) {
      result = result.filter((j) => j.score >= filter.minScore)
    }

    result.sort((a, b) => {
      if (filter.sortBy === 'score') return b.score - a.score
      if (filter.sortBy === 'date') {
        const aDate = a.posted_date ? new Date(a.posted_date).getTime() : 0
        const bDate = b.posted_date ? new Date(b.posted_date).getTime() : 0
        return bDate - aDate
      }
      if (filter.sortBy === 'salary') {
        const extractMin = (s: string | undefined) => {
          if (!s) return 0
          const match = s.replace(/,/g, '').match(/\d+/)
          return match ? parseInt(match[0]) : 0
        }
        return extractMin(b.salary) - extractMin(a.salary)
      }
      return 0
    })

    return result
  }, [jobs, filter, refreshKey, acceptedIds, rejectedIds])

  async function handleRefresh() {
    await loadJobs()
    setRefreshKey((k) => k + 1)
  }

  return (
    <div className="min-h-screen md:pt-16 pb-20 md:pb-6">
      {/* Header */}
      <div className="sticky top-0 md:top-16 z-30 bg-white/90 dark:bg-dark-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 pt-4 pb-3 md:pt-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-2xl">🔍</span>
                Explore Jobs
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                {loading ? 'Loading...' : `${filteredJobs.length} of ${jobs.length} jobs`}
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <svg
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              Refresh
            </button>
          </div>
        </div>
        <FilterBar />
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 animate-pulse"
              >
                <div className="flex justify-between mb-3">
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                  </div>
                  <div className="h-6 w-12 bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
                <div className="space-y-2 mb-3">
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                  <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
                </div>
                <div className="flex gap-2">
                  <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                  <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <JobGrid
            jobs={filteredJobs}
            emptyMessage="No jobs match your current filters. Try adjusting them above."
            showAccept={true}
            showReject={true}
            acceptedIds={acceptedIds}
            appliedIds={appliedIds}
          />
        )}
      </div>
    </div>
  )
}
