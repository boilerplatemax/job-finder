'use client'

import { useMemo } from 'react'
import { useJobStore } from '@/store/jobStore'
import { motion, AnimatePresence } from 'framer-motion'

function AnimatedCount({ value }: { value: number }) {
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={value}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.2 }}
        className="inline-block tabular-nums"
      >
        {value}
      </motion.span>
    </AnimatePresence>
  )
}

export default function StatsBar() {
  const jobs = useJobStore((s) => s.jobs)
  const accepted = useJobStore((s) => s.accepted)
  const rejected = useJobStore((s) => s.rejected)

  const decidedIds = useMemo(() => {
    const ids = new Set<string>()
    for (const d of accepted) ids.add(d.job.id)
    for (const d of rejected) ids.add(d.job.id)
    return ids
  }, [accepted, rejected])

  const inQueue = useMemo(
    () => jobs.filter((j) => !decidedIds.has(j.id)).length,
    [jobs, decidedIds]
  )

  const appliedCount = accepted.filter((d) => d.applied).length

  return (
    <div className="w-full px-4 py-2">
      <div className="flex items-center justify-center gap-4 sm:gap-8">
        <div className="flex items-center gap-1.5 text-sm">
          <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
          <span className="text-slate-500 dark:text-slate-400">Queue:</span>
          <span className="font-semibold text-slate-900 dark:text-white">
            <AnimatedCount value={inQueue} />
          </span>
        </div>
        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />
        <div className="flex items-center gap-1.5 text-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="text-slate-500 dark:text-slate-400">Accepted:</span>
          <span className="font-semibold text-slate-900 dark:text-white">
            <AnimatedCount value={accepted.length} />
          </span>
        </div>
        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />
        <div className="flex items-center gap-1.5 text-sm">
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <span className="text-slate-500 dark:text-slate-400">Applied:</span>
          <span className="font-semibold text-slate-900 dark:text-white">
            <AnimatedCount value={appliedCount} />
          </span>
        </div>
      </div>
    </div>
  )
}
