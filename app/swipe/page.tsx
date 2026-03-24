'use client'

import { useEffect, useCallback, useMemo } from 'react'
import { useJobStore } from '@/store/jobStore'
import StatsBar from '@/components/StatsBar'
import SwipeStack from '@/components/SwipeStack'

function SkeletonCard() {
  return (
    <div className="w-full h-full bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 animate-pulse">
      <div className="flex justify-center mb-4">
        <div className="h-10 w-36 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
      <div className="h-7 bg-slate-200 dark:bg-slate-800 rounded-lg mb-2 w-3/4" />
      <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg mb-4 w-1/2" />
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />
      </div>
      <div className="flex gap-2 mb-4">
        <div className="h-7 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-7 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-7 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg" />
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-4/5" />
      </div>
    </div>
  )
}

export default function SwipePage() {
  const jobs = useJobStore((s) => s.jobs)
  const accepted = useJobStore((s) => s.accepted)
  const rejected = useJobStore((s) => s.rejected)
  const loading = useJobStore((s) => s.loading)
  const loadJobs = useJobStore((s) => s.loadJobs)
  const swipeRight = useJobStore((s) => s.swipeRight)
  const swipeLeft = useJobStore((s) => s.swipeLeft)
  const undoLast = useJobStore((s) => s.undoLast)

  useEffect(() => {
    if (jobs.length === 0) {
      loadJobs()
    }
  }, [jobs.length, loadJobs])

  const decidedIds = useMemo(() => {
    const ids = new Set<string>()
    for (const d of accepted) ids.add(d.job.id)
    for (const d of rejected) ids.add(d.job.id)
    return ids
  }, [accepted, rejected])

  const unseenJobs = useMemo(
    () => jobs.filter((j) => !decidedIds.has(j.id)),
    [jobs, decidedIds]
  )

  const currentJob = unseenJobs[0]
  const isDone = jobs.length > 0 && unseenJobs.length === 0
  const unseenIndex = jobs.length - unseenJobs.length

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!currentJob) return
      if (e.key === 'ArrowRight') {
        swipeRight(currentJob)
      } else if (e.key === 'ArrowLeft') {
        swipeLeft(currentJob)
      } else if (e.key === 'z' || e.key === 'Z') {
        undoLast()
      }
    },
    [currentJob, swipeRight, swipeLeft, undoLast]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <div className="flex flex-col h-screen md:pt-16 pb-16 md:pb-0">
      {/* Stats */}
      <div className="shrink-0 pt-3 md:pt-4">
        <StatsBar />
      </div>

      {/* Position indicator */}
      {jobs.length > 0 && !isDone && (
        <div className="shrink-0 flex items-center justify-center py-1.5">
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            {unseenIndex + 1} of {jobs.length} &middot; {unseenJobs.length} remaining
          </span>
        </div>
      )}

      {/* Swipe stack */}
      <div className="flex-1 flex flex-col min-h-0">
        {loading ? (
          <div className="flex-1 relative w-full max-w-sm mx-auto px-4 py-4">
            <SkeletonCard />
          </div>
        ) : (
          <SwipeStack />
        )}
      </div>

      {/* Controls */}
      {!loading && !isDone && jobs.length > 0 && (
        <div className="shrink-0 flex items-center justify-center gap-4 py-3 px-4">
          {/* Undo */}
          <button
            onClick={undoLast}
            disabled={accepted.length === 0 && rejected.length === 0}
            className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-500/40 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            title="Undo (Z)"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
            </svg>
          </button>

          {/* Reject */}
          <button
            onClick={() => currentJob && swipeLeft(currentJob)}
            className="w-14 h-14 rounded-full border border-rose-500/30 bg-rose-500/10 flex items-center justify-center text-rose-500 dark:text-rose-400 hover:bg-rose-500/20 hover:scale-105 transition-all shadow-lg"
            title="Pass (← Arrow)"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Accept */}
          <button
            onClick={() => currentJob && swipeRight(currentJob)}
            className="w-14 h-14 rounded-full border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-500 dark:text-emerald-400 hover:bg-emerald-500/20 hover:scale-105 transition-all shadow-lg"
            title="Accept (→ Arrow)"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </button>

          {/* Keyboard hint */}
          <div className="hidden sm:flex flex-col items-center gap-0.5 text-[10px] text-slate-400 dark:text-slate-600 w-10">
            <span>← / →</span>
            <span>Z undo</span>
          </div>
        </div>
      )}
    </div>
  )
}
