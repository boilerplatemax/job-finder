'use client'

import { useMemo, useState } from 'react'
import { useJobStore } from '@/store/jobStore'
import SwipeCard from './SwipeCard'
import { motion } from 'framer-motion'

export default function SwipeStack() {
  const jobs = useJobStore((s) => s.jobs)
  const accepted = useJobStore((s) => s.accepted)
  const rejected = useJobStore((s) => s.rejected)
  const swipeRight = useJobStore((s) => s.swipeRight)
  const swipeLeft = useJobStore((s) => s.swipeLeft)
  const loadJobs = useJobStore((s) => s.loadJobs)
  const [refreshing, setRefreshing] = useState(false)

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

  const remaining = unseenJobs.slice(0, 3)
  const done = unseenJobs.length === 0

  async function handleRefresh() {
    setRefreshing(true)
    try {
      await loadJobs()
    } finally {
      setRefreshing(false)
    }
  }

  if (done || jobs.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="w-24 h-24 rounded-3xl bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center"
        >
          <svg className="w-12 h-12 text-slate-400 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
          </svg>
        </motion.div>
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            {jobs.length === 0 ? 'No Jobs Loaded' : "You've Reviewed All Jobs"}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-xs">
            {jobs.length === 0
              ? 'Jobs will appear here once loaded. Check back soon.'
              : 'Great work! Check back later for new jobs, or browse your saved listings.'}
          </p>
        </div>
        <div className="flex flex-col gap-3 items-center">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-5 py-2.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-sm font-semibold hover:bg-sky-500/20 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <svg
              className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
            </svg>
            {refreshing ? 'Checking...' : 'Check for New Jobs'}
          </button>
          {jobs.length > 0 && (
            <div className="flex gap-3">
              <a
                href="/accepted"
                className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-sm font-medium hover:bg-emerald-500/20 transition-all"
              >
                View Accepted
              </a>
              <a
                href="/explore"
                className="px-4 py-2 rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20 text-sm font-medium hover:bg-slate-500/20 transition-all"
              >
                Explore All
              </a>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 relative w-full max-w-sm mx-auto px-4">
      <div className="relative h-full">
        {remaining.map((job, idx) => {
          const isTop = idx === 0
          const scale = 1 - idx * 0.04
          const offsetY = idx * -10
          const zIndex = 10 - idx

          return (
            <SwipeCard
              key={job.id}
              job={job}
              onSwipeLeft={swipeLeft}
              onSwipeRight={swipeRight}
              isTop={isTop}
              zIndex={zIndex}
              offsetY={offsetY}
              scale={scale}
            />
          )
        })}
      </div>
    </div>
  )
}
