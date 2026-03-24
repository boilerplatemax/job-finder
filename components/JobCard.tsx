'use client'

import { Job } from '@/types/job'

interface JobCardProps {
  job: Job
  showAccept?: boolean
  showReject?: boolean
  showRestore?: boolean
  showApplied?: boolean
  isApplied?: boolean
  onAccept?: () => void
  onReject?: () => void
  onRestore?: () => void
  onApplied?: () => void
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 8
      ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
      : score >= 5
      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30'
      : 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30'

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border ${color}`}>
      {score.toFixed(1)}
    </span>
  )
}

export default function JobCard({
  job,
  showAccept = false,
  showReject = false,
  showRestore = false,
  showApplied = false,
  isApplied = false,
  onAccept,
  onReject,
  onRestore,
  onApplied,
}: JobCardProps) {
  const visibleTags = job.tags.slice(0, 3)
  const hasMoreTags = job.tags.length > 3

  const jobTypeColor =
    job.job_type === 'full-time'
      ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
      : job.job_type === 'part-time'
      ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
      : 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'

  const postedLabel = job.posted_date
    ? (() => {
        const diff = Math.floor(
          (Date.now() - new Date(job.posted_date).getTime()) / 86400000
        )
        return diff === 0 ? 'Today' : diff === 1 ? '1d ago' : `${diff}d ago`
      })()
    : null

  return (
    <div className="group bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-black/30 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 dark:text-white text-sm leading-tight line-clamp-2 group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
            {job.title}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 truncate">{job.company}</p>
        </div>
        <ScoreBadge score={job.score} />
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-1.5 text-xs text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1">
          <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          {job.location}
        </span>
        {job.salary && (
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {job.salary}
          </span>
        )}
      </div>

      {/* Pills row */}
      <div className="flex flex-wrap gap-1.5">
        {job.is_remote && (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 uppercase tracking-wide">
            Remote
          </span>
        )}
        {job.job_type && (
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium border capitalize ${jobTypeColor}`}>
            {job.job_type}
          </span>
        )}
        <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          {job.source}
        </span>
        {postedLabel && (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700">
            {postedLabel}
          </span>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1">
        {visibleTags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700/50"
          >
            {tag}
          </span>
        ))}
        {hasMoreTags && (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-medium text-slate-400 dark:text-slate-500">
            +{job.tags.length - 3} more
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/50">
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 text-center text-xs text-sky-500 dark:text-sky-400 hover:text-sky-600 dark:hover:text-sky-300 font-medium py-1.5 rounded-lg border border-sky-500/20 hover:bg-sky-500/10 transition-all"
        >
          View Job
        </a>
        {showAccept && (
          <button
            onClick={onAccept}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-500 dark:text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/10 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            Accept
          </button>
        )}
        {showReject && (
          <button
            onClick={onReject}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-500 dark:text-rose-400 border border-rose-500/20 rounded-lg hover:bg-rose-500/10 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Pass
          </button>
        )}
        {showRestore && (
          <button
            onClick={onRestore}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-amber-500 dark:text-amber-400 border border-amber-500/20 rounded-lg hover:bg-amber-500/10 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
            </svg>
            Restore
          </button>
        )}
        {showApplied && (
          <button
            onClick={onApplied}
            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium border rounded-lg transition-all ${
              isApplied
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              {isApplied ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
              )}
            </svg>
            {isApplied ? 'Applied' : 'Mark Applied'}
          </button>
        )}
      </div>
    </div>
  )
}
