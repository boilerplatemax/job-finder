'use client'

import { useRef } from 'react'
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import { Job } from '@/types/job'

interface SwipeCardProps {
  job: Job
  onSwipeLeft: (job: Job) => void
  onSwipeRight: (job: Job) => void
  isTop: boolean
  zIndex: number
  offsetY: number
  scale: number
}

const SWIPE_THRESHOLD = 100

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 8
      ? 'bg-emerald-500 text-white shadow-emerald-500/40'
      : score >= 5
      ? 'bg-amber-500 text-white shadow-amber-500/40'
      : 'bg-rose-500 text-white shadow-rose-500/40'
  const label = score >= 8 ? 'Great Match' : score >= 5 ? 'Good Match' : 'Low Match'

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl shadow-lg ${color}`}>
      <span className="text-2xl font-black">{score.toFixed(1)}</span>
      <span className="text-sm font-semibold opacity-90">{label}</span>
    </div>
  )
}

export default function SwipeCard({
  job,
  onSwipeLeft,
  onSwipeRight,
  isTop,
  zIndex,
  offsetY,
  scale,
}: SwipeCardProps) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 300], [-20, 20])
  const acceptOpacity = useTransform(x, [20, SWIPE_THRESHOLD], [0, 1])
  const rejectOpacity = useTransform(x, [-SWIPE_THRESHOLD, -20], [1, 0])
  const cardOpacity = useTransform(x, [-400, -200, 0, 200, 400], [0, 1, 1, 1, 0])

  const postedLabel = job.posted_date
    ? (() => {
        const diff = Math.floor(
          (Date.now() - new Date(job.posted_date).getTime()) / 86400000
        )
        return diff === 0 ? 'Today' : diff === 1 ? '1 day ago' : `${diff} days ago`
      })()
    : 'Unknown'

  const jobTypeColor =
    job.job_type === 'full-time'
      ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20'
      : job.job_type === 'part-time'
      ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
      : 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x > SWIPE_THRESHOLD) {
      onSwipeRight(job)
    } else if (info.offset.x < -SWIPE_THRESHOLD) {
      onSwipeLeft(job)
    }
  }

  return (
    <motion.div
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        scale,
        y: offsetY,
        zIndex,
        opacity: isTop ? cardOpacity : 1,
      }}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragEnd={isTop ? handleDragEnd : undefined}
      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
      whileDrag={{ cursor: 'grabbing' }}
    >
      <div className="w-full h-full bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl shadow-slate-300/60 dark:shadow-black/60 overflow-hidden flex flex-col">
        {/* Accept overlay */}
        {isTop && (
          <motion.div
            style={{ opacity: acceptOpacity }}
            className="absolute inset-0 bg-emerald-500/10 border-2 border-emerald-500/60 rounded-2xl z-10 flex items-start justify-end p-6 pointer-events-none"
          >
            <div className="bg-emerald-500 rounded-2xl p-3 shadow-lg shadow-emerald-500/30">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
          </motion.div>
        )}

        {/* Reject overlay */}
        {isTop && (
          <motion.div
            style={{ opacity: rejectOpacity }}
            className="absolute inset-0 bg-rose-500/10 border-2 border-rose-500/60 rounded-2xl z-10 flex items-start justify-start p-6 pointer-events-none"
          >
            <div className="bg-rose-500 rounded-2xl p-3 shadow-lg shadow-rose-500/30">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </motion.div>
        )}

        {/* Card content */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-4">
          {/* Score badge */}
          <div className="flex justify-center pt-1">
            <ScoreBadge score={job.score} />
          </div>

          {/* Title and company */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">{job.title}</h2>
            <p className="text-sky-600 dark:text-sky-400 font-semibold mt-1">{job.company}</p>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-dark-950/60 rounded-xl px-3 py-2">
              <svg className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
              <span className="text-xs text-slate-600 dark:text-slate-300 leading-tight">{job.location}</span>
            </div>
            {job.salary && (
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-dark-950/60 rounded-xl px-3 py-2">
                <svg className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-xs text-slate-600 dark:text-slate-300 leading-tight">{job.salary}</span>
              </div>
            )}
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-dark-950/60 rounded-xl px-3 py-2">
              <svg className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs text-slate-600 dark:text-slate-300">{postedLabel}</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-dark-950/60 rounded-xl px-3 py-2">
              <svg className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3" />
              </svg>
              <span className="text-xs text-slate-600 dark:text-slate-300">{job.source}</span>
            </div>
          </div>

          {/* Pills */}
          <div className="flex flex-wrap gap-1.5">
            {job.is_remote && (
              <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20">
                Remote
              </span>
            )}
            {job.job_type && (
              <span className={`px-2.5 py-1 rounded-lg text-xs font-medium border capitalize ${jobTypeColor}`}>
                {job.job_type}
              </span>
            )}
          </div>

          {/* Tags */}
          <div>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {job.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">About the Role</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{job.description}</p>
          </div>

          {/* View full posting link */}
          <div className="pt-2 pb-1">
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-sky-500/30 text-sky-500 dark:text-sky-400 hover:bg-sky-500/10 text-sm font-semibold transition-all"
              onClick={(e) => e.stopPropagation()}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
              View Full Posting
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
