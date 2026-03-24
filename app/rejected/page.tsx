'use client'

import { useJobStore } from '@/store/jobStore'
import StatsBar from '@/components/StatsBar'
import JobCard from '@/components/JobCard'

export default function RejectedPage() {
  const rejected = useJobStore((s) => s.rejected)
  const restoreJob = useJobStore((s) => s.restoreJob)

  return (
    <div className="min-h-screen md:pt-16 pb-20 md:pb-6">
      {/* Header */}
      <div className="sticky top-0 md:top-16 z-30 bg-white/90 dark:bg-dark-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 pt-4 pb-3 md:pt-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="text-2xl">👋</span>
                Passed Jobs
                {rejected.length > 0 && (
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 dark:text-rose-400 text-sm font-semibold border border-rose-500/20">
                    {rejected.length}
                  </span>
                )}
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                Changed your mind? Restore any job to your swipe queue.
              </p>
            </div>
          </div>
        </div>
        <StatsBar />
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto">
        {rejected.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
            <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-5">
              <svg className="w-10 h-10 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Passed Jobs</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm max-w-xs leading-relaxed">
              Jobs you swipe left on will appear here. You can always restore them if you change your mind.
            </p>
            <a
              href="/swipe"
              className="mt-6 px-5 py-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-sm font-semibold hover:bg-sky-500/20 transition-all"
            >
              Start Swiping
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
            {rejected.map((decision) => (
              <JobCard
                key={decision.job.id}
                job={decision.job}
                showRestore={true}
                onRestore={() => restoreJob(decision.job.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
