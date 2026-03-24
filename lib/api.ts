import { Job, SwipeDecision } from '@/types/job'
import { getSupabase, isSupabaseConfigured } from './supabase'

function db() {
  const client = getSupabase()
  if (!client) throw new Error('Supabase not configured')
  return client
}

// ─── Jobs ────────────────────────────────────────────────────────────────────

export async function fetchJobs(): Promise<Job[]> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await db()
        .from('jobs')
        .select('*')
        .order('score', { ascending: false })
      if (!error && data) {
        return data.map((row) => ({
          ...row,
          tags: row.tags || [],
          is_remote: row.is_remote || false,
          score: row.score || 0,
        }))
      }
      console.warn('Supabase jobs fetch error:', error)
    } catch (e) {
      console.warn('Supabase unavailable:', e)
    }
  }

  try {
    const res = await fetch('/api/jobs')
    if (res.ok) return res.json()
  } catch {}

  const { mockJobs } = await import('./mockData')
  return mockJobs
}

// ─── Decisions ───────────────────────────────────────────────────────────────

export interface DecisionRow {
  job_id: string
  decision: SwipeDecision
  applied: boolean
  created_at: string
}

export async function fetchDecisions(): Promise<DecisionRow[]> {
  if (!isSupabaseConfigured()) return []
  try {
    const { data, error } = await db().from('decisions').select('*')
    if (!error && data) return data
  } catch {}
  return []
}

export async function postFeedback(jobId: string, decision: SwipeDecision, job?: Job): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await db().from('decisions').upsert({ job_id: jobId, decision }, { onConflict: 'job_id' })
      if (job) await updatePreferences(job, decision)
      return
    } catch (e) {
      console.warn('Supabase feedback error:', e)
    }
  }

  try {
    await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: jobId, decision, job }),
    })
  } catch {}
}

export async function markApplied(jobId: string): Promise<void> {
  if (!isSupabaseConfigured()) return
  try {
    await db().from('decisions').update({ applied: true }).eq('job_id', jobId)
  } catch {}
}

// ─── Preferences ─────────────────────────────────────────────────────────────

async function incrementPref(category: string, key: string, decision: SwipeDecision) {
  if (!key) return
  const prefKey = `${category}:${key}`
  const col = decision === 'accepted' ? 'accepted' : 'rejected'

  const { data: existing } = await db()
    .from('preferences')
    .select('accepted, rejected')
    .eq('key', prefKey)
    .single()

  if (existing) {
    await db().from('preferences').update({ [col]: (existing[col] || 0) + 1 }).eq('key', prefKey)
  } else {
    await db().from('preferences').insert({
      key: prefKey,
      category,
      [col]: 1,
      [col === 'accepted' ? 'rejected' : 'accepted']: 0,
    })
  }
}

async function updatePreferences(job: Job, decision: SwipeDecision) {
  try {
    for (const tag of (job.tags || [])) {
      await incrementPref('tag', tag, decision)
    }
    await incrementPref('source', job.source, decision)
    await incrementPref('location', job.location, decision)
    if (job.job_type) await incrementPref('job_type', job.job_type, decision)
    if (job.is_remote) await incrementPref('remote', 'true', decision)
    await incrementPref('total', 'all', decision)
  } catch (e) {
    console.warn('Preferences update error:', e)
  }
}

export async function fetchPreferences(): Promise<Record<string, unknown>> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await db().from('preferences').select('*')
      if (!error && data) {
        const prefs: Record<string, Record<string, { accepted: number; rejected: number }>> = {
          tags: {}, sources: {}, locations: {}, job_types: {},
        }
        let remoteAccepted = 0, remoteRejected = 0
        let totalAccepted = 0, totalRejected = 0

        for (const row of data) {
          const key = row.key.split(':').slice(1).join(':')
          switch (row.category) {
            case 'tag': prefs.tags[key] = { accepted: row.accepted, rejected: row.rejected }; break
            case 'source': prefs.sources[key] = { accepted: row.accepted, rejected: row.rejected }; break
            case 'location': prefs.locations[key] = { accepted: row.accepted, rejected: row.rejected }; break
            case 'job_type': prefs.job_types[key] = { accepted: row.accepted, rejected: row.rejected }; break
            case 'remote': remoteAccepted = row.accepted; remoteRejected = row.rejected; break
            case 'total': totalAccepted = row.accepted; totalRejected = row.rejected; break
          }
        }
        return {
          ...prefs,
          is_remote: { accepted: remoteAccepted, rejected: remoteRejected },
          total: { accepted: totalAccepted, rejected: totalRejected },
        }
      }
    } catch {}
  }

  try {
    const res = await fetch('/api/preferences')
    if (res.ok) return res.json()
  } catch {}
  return {}
}
