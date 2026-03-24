import { Job } from '@/types/job'

interface PrefBucket {
  accepted: number
  rejected: number
}

export interface PreferenceData {
  tags: Record<string, PrefBucket>
  sources: Record<string, PrefBucket>
  locations: Record<string, PrefBucket>
  job_types: Record<string, PrefBucket>
  is_remote: PrefBucket
  total: PrefBucket
}

/**
 * Compute a preference score modifier for a job based on accumulated user preferences.
 * Returns a number between -3 and +5 to add to the base score.
 */
export function computePreferenceModifier(job: Job, prefs: PreferenceData): number {
  if (!prefs || !prefs.total || prefs.total.accepted + prefs.total.rejected < 3) {
    return 0 // Not enough data yet
  }

  let modifier = 0
  let signals = 0

  // Tag affinity
  if (job.tags && prefs.tags) {
    let tagScore = 0
    let tagCount = 0
    for (const tag of job.tags) {
      const bucket = prefs.tags[tag]
      if (bucket && (bucket.accepted + bucket.rejected > 0)) {
        const ratio = bucket.accepted / (bucket.accepted + bucket.rejected)
        tagScore += ratio - 0.5 // -0.5 to +0.5 per tag
        tagCount++
      }
    }
    if (tagCount > 0) {
      modifier += (tagScore / tagCount) * 4 // Weight: up to ±2
      signals++
    }
  }

  // Source affinity
  if (job.source && prefs.sources?.[job.source]) {
    const bucket = prefs.sources[job.source]
    if (bucket.accepted + bucket.rejected > 0) {
      const ratio = bucket.accepted / (bucket.accepted + bucket.rejected)
      modifier += (ratio - 0.5) * 2 // ±1
      signals++
    }
  }

  // Location affinity
  if (job.location && prefs.locations?.[job.location]) {
    const bucket = prefs.locations[job.location]
    if (bucket.accepted + bucket.rejected > 0) {
      const ratio = bucket.accepted / (bucket.accepted + bucket.rejected)
      modifier += (ratio - 0.5) * 2 // ±1
      signals++
    }
  }

  // Job type affinity
  if (job.job_type && prefs.job_types?.[job.job_type]) {
    const bucket = prefs.job_types[job.job_type]
    if (bucket.accepted + bucket.rejected > 0) {
      const ratio = bucket.accepted / (bucket.accepted + bucket.rejected)
      modifier += (ratio - 0.5) * 2 // ±1
      signals++
    }
  }

  // Remote affinity
  if (job.is_remote && prefs.is_remote) {
    const bucket = prefs.is_remote
    if (bucket.accepted + bucket.rejected > 0) {
      const ratio = bucket.accepted / (bucket.accepted + bucket.rejected)
      modifier += (ratio - 0.5) * 2 // ±1
      signals++
    }
  }

  // Clamp to [-3, +5]
  return Math.max(-3, Math.min(5, Math.round(modifier * 10) / 10))
}
