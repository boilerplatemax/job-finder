'use client'

import { Job } from '@/types/job'
import JobCard from './JobCard'
import { useJobStore } from '@/store/jobStore'

interface JobGridProps {
  jobs: Job[]
  emptyMessage?: string
  showAccept?: boolean
  showReject?: boolean
  showRestore?: boolean
  showApplied?: boolean
  acceptedIds?: Set<string>
  appliedIds?: Set<string>
}

export default function JobGrid({
  jobs,
  emptyMessage = 'No jobs to display.',
  showAccept = false,
  showReject = false,
  showRestore = false,
  showApplied = false,
  acceptedIds,
  appliedIds,
}: JobGridProps) {
  const swipeRight = useJobStore((s) => s.swipeRight)
  const swipeLeft = useJobStore((s) => s.swipeLeft)
  const restoreJob = useJobStore((s) => s.restoreJob)
  const markApplied = useJobStore((s) => s.markApplied)

  if (jobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          showAccept={showAccept && !acceptedIds?.has(job.id)}
          showReject={showReject}
          showRestore={showRestore}
          showApplied={showApplied}
          isApplied={appliedIds?.has(job.id) ?? false}
          onAccept={() => swipeRight(job)}
          onReject={() => swipeLeft(job)}
          onRestore={() => restoreJob(job.id)}
          onApplied={() => markApplied(job.id)}
        />
      ))}
    </div>
  )
}
