'use client'

import { useState } from 'react'
import { useJobStore } from '@/store/jobStore'
import StatsBar from '@/components/StatsBar'
import JobCard from '@/components/JobCard'

export default function AcceptedPage() {
  const accepted = useJobStore((s) => s.accepted)
  const markApplied = useJobStore((s) => s.markApplied)
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'applied'>('date')

  const sorted = [...accepted].sort((a, b) => {
    if (sortBy === 'score') return b.job.score - a.job.score
    if (sortBy === 'applied') {
      if (a.applied === b.applied) return 0
      return a.applied ? 1 : -1
    }
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  })

  const appliedCount = accepted.filter((d) => d.applied).length

  return (
    <div className="min-h-screen md:pt-16 pb-20 md:pb-6">
      {/* Header */}
      <div className="sticky top-0 md:top-16 z-30 bg-white/90 dark:bg-dark-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 pt-4 pb-3 md:pt-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-2xl">💚</span>
                Accepted Jobs
                {accepted.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold border border-emerald-500/20">
                    {accepted.length}
                  </span>
                )}
              </h1>
              {accepted.length > 0 && (
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                  {appliedCount} of {accepted.length} applied
                </p>
              )}
            </div>

            {accepted.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400 dark:text-slate-500">Sort:</span>
                {([
                  { value: 'date', label: 'Recent' },
                  { value: 'score', label: 'Score' },
                  { value: 'applied', label: 'Applied' },
                ] as { value: typeof sortBy; label: string }[]).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                      sortBy === opt.value
                        ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300 border-sky-500/30'
                        : 'text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <StatsBar />
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto">
        {accepted.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
            <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-5">
              <svg className="w-10 h-10 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Accepted Jobs Yet</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs leading-relaxed">
              Start swiping right on jobs you like. They will appear here so you can track applications.
            </p>
            <a
              href="/swipe"
              className="mt-6 px-5 py-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-sm font-semibold hover:bg-sky-500/20 transition-all"
            >
              Start Swiping
            </a>
          </div>
        ) : (
          <>
            {/* Progress bar */}
            <div className="px-4 pt-4 pb-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                <span>Application progress</span>
                <span className="font-semibold text-slate-900 dark:text-white">{appliedCount}/{accepted.length}</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: accepted.length > 0 ? `${(appliedCount / accepted.length) * 100}%` : '0%' }}
                />
              </div>
            </div>

            {/* Job grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
              {sorted.map((decision) => (
                <JobCard
                  key={decision.job.id}
                  job={decision.job}
                  showApplied={true}
                  isApplied={decision.applied}
                  onApplied={() => markApplied(decision.job.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
