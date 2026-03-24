'use client'

import { useState } from 'react'
import { useJobStore } from '@/store/jobStore'
import { FilterState, StatusFilter } from '@/types/job'

const STATUS_OPTIONS: { label: string; value: StatusFilter }[] = [
  { label: 'New', value: 'unseen' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Passed', value: 'rejected' },
  { label: 'All', value: 'all' },
]

const LOCATIONS = ['', 'Victoria, BC', 'Langford, BC', 'Remote (Canada)']
const JOB_TYPES = ['', 'full-time', 'part-time', 'contract']
const SOURCES = ['', 'RemoteOK', 'WorkBC', 'Indeed', 'Job Bank Canada', 'Remotive']
const SORT_OPTIONS: { label: string; value: FilterState['sortBy'] }[] = [
  { label: 'Best Match', value: 'score' },
  { label: 'Newest', value: 'date' },
  { label: 'Salary', value: 'salary' },
]
const SCORE_OPTIONS = [
  { label: 'Any Score', value: 0 },
  { label: '5+', value: 5 },
  { label: '7+', value: 7 },
  { label: '9+', value: 9 },
]

interface FilterPillProps {
  label: string
  active: boolean
  onClick: () => void
}

function FilterPill({ label, active, onClick }: FilterPillProps) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap ${
        active
          ? 'bg-sky-500/20 text-sky-600 dark:text-sky-300 border-sky-500/40'
          : 'bg-white dark:bg-dark-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-700 dark:hover:text-slate-300'
      }`}
    >
      {label}
    </button>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium shrink-0">{label}:</span>
      {children}
    </div>
  )
}

export default function FilterBar() {
  const filter = useJobStore((s) => s.filter)
  const setFilter = useJobStore((s) => s.setFilter)
  const [expanded, setExpanded] = useState(false)

  const activeFilterCount = [
    filter.location !== '',
    filter.jobType !== '',
    filter.source !== '',
    filter.isRemote !== null,
    filter.minScore > 0,
    filter.sortBy !== 'score',
    filter.status !== 'unseen',
  ].filter(Boolean).length

  const hasActiveFilters = activeFilterCount > 0

  function clearAll() {
    setFilter('location', '')
    setFilter('jobType', '')
    setFilter('source', '')
    setFilter('isRemote', null)
    setFilter('minScore', 0)
    setFilter('sortBy', 'score')
    setFilter('status', 'unseen')
  }

  return (
    <div className="w-full border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-dark-950/80 backdrop-blur-sm">
      {/* Compact row — always visible */}
      <div className="flex items-center gap-3 px-4 py-2.5">
        {/* Sort pills — always shown */}
        <FilterGroup label="Sort">
          {SORT_OPTIONS.map((opt) => (
            <FilterPill
              key={opt.value}
              label={opt.label}
              active={filter.sortBy === opt.value}
              onClick={() => setFilter('sortBy', opt.value)}
            />
          ))}
        </FilterGroup>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 shrink-0" />

        {/* Status filter — always shown */}
        <FilterGroup label="Show">
          {STATUS_OPTIONS.map((opt) => (
            <FilterPill
              key={opt.value}
              label={opt.label}
              active={filter.status === opt.value}
              onClick={() => setFilter('status', opt.value)}
            />
          ))}
        </FilterGroup>

        <div className="w-px h-5 bg-slate-200 dark:bg-slate-700 shrink-0" />

        {/* Remote toggle — always shown */}
        <FilterGroup label="Remote">
          <FilterPill
            label="Any"
            active={filter.isRemote === null}
            onClick={() => setFilter('isRemote', null)}
          />
          <FilterPill
            label="Remote"
            active={filter.isRemote === true}
            onClick={() => setFilter('isRemote', true)}
          />
          <FilterPill
            label="On-Site"
            active={filter.isRemote === false}
            onClick={() => setFilter('isRemote', false)}
          />
        </FilterGroup>

        <div className="flex-1" />

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
            expanded || hasActiveFilters
              ? 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/30'
              : 'text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
          }`}
        >
          <svg className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
          </svg>
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-sky-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Clear all */}
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium text-rose-500 dark:text-rose-400 border border-rose-500/20 bg-rose-500/5 dark:bg-rose-500/10 hover:bg-rose-500/10 dark:hover:bg-rose-500/20 transition-all whitespace-nowrap"
          >
            Clear
          </button>
        )}
      </div>

      {/* Expanded filter panel */}
      {expanded && (
        <div className="px-4 pb-3 space-y-2.5 border-t border-slate-100 dark:border-slate-800/50 pt-2.5">
          {/* Job Type */}
          <FilterGroup label="Type">
            {JOB_TYPES.map((type) => (
              <FilterPill
                key={type || 'any'}
                label={type || 'Any'}
                active={filter.jobType === type}
                onClick={() => setFilter('jobType', type)}
              />
            ))}
          </FilterGroup>

          {/* Location */}
          <FilterGroup label="Location">
            {LOCATIONS.map((loc) => (
              <FilterPill
                key={loc || 'any'}
                label={loc || 'Any'}
                active={filter.location === loc}
                onClick={() => setFilter('location', loc)}
              />
            ))}
          </FilterGroup>

          {/* Source */}
          <FilterGroup label="Source">
            {SOURCES.map((src) => (
              <FilterPill
                key={src || 'any'}
                label={src || 'Any'}
                active={filter.source === src}
                onClick={() => setFilter('source', src)}
              />
            ))}
          </FilterGroup>

          {/* Score */}
          <FilterGroup label="Min Score">
            {SCORE_OPTIONS.map((opt) => (
              <FilterPill
                key={opt.value}
                label={opt.label}
                active={filter.minScore === opt.value}
                onClick={() => setFilter('minScore', opt.value)}
              />
            ))}
          </FilterGroup>
        </div>
      )}
    </div>
  )
}
