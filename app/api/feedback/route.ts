import { NextResponse } from 'next/server'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { join } from 'path'

const DATA_DIR = join(process.cwd(), 'data')
const FEEDBACK_FILE = join(DATA_DIR, 'feedback.json')
const PREFERENCES_FILE = join(DATA_DIR, 'preferences.json')

interface FeedbackEntry {
  job_id: string
  decision: 'accepted' | 'rejected'
  timestamp: string
  job?: Record<string, unknown>
}

interface PreferenceData {
  tags: Record<string, { accepted: number; rejected: number }>
  sources: Record<string, { accepted: number; rejected: number }>
  locations: Record<string, { accepted: number; rejected: number }>
  job_types: Record<string, { accepted: number; rejected: number }>
  is_remote: { accepted: number; rejected: number }
  total: { accepted: number; rejected: number }
}

function loadFeedback(): FeedbackEntry[] {
  if (!existsSync(FEEDBACK_FILE)) return []
  try {
    return JSON.parse(readFileSync(FEEDBACK_FILE, 'utf-8'))
  } catch {
    return []
  }
}

function saveFeedback(data: FeedbackEntry[]) {
  mkdirSync(DATA_DIR, { recursive: true })
  writeFileSync(FEEDBACK_FILE, JSON.stringify(data, null, 2))
}

function loadPreferences(): PreferenceData {
  if (!existsSync(PREFERENCES_FILE)) {
    return {
      tags: {},
      sources: {},
      locations: {},
      job_types: {},
      is_remote: { accepted: 0, rejected: 0 },
      total: { accepted: 0, rejected: 0 },
    }
  }
  try {
    return JSON.parse(readFileSync(PREFERENCES_FILE, 'utf-8'))
  } catch {
    return {
      tags: {},
      sources: {},
      locations: {},
      job_types: {},
      is_remote: { accepted: 0, rejected: 0 },
      total: { accepted: 0, rejected: 0 },
    }
  }
}

function savePreferences(data: PreferenceData) {
  mkdirSync(DATA_DIR, { recursive: true })
  writeFileSync(PREFERENCES_FILE, JSON.stringify(data, null, 2))
}

function incrementPref(
  bucket: Record<string, { accepted: number; rejected: number }>,
  key: string,
  decision: 'accepted' | 'rejected'
) {
  if (!key) return
  if (!bucket[key]) bucket[key] = { accepted: 0, rejected: 0 }
  bucket[key][decision]++
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { job_id, decision, job } = body as {
      job_id: string
      decision: 'accepted' | 'rejected'
      job?: Record<string, unknown>
    }

    if (!job_id || !decision) {
      return NextResponse.json({ error: 'Missing job_id or decision' }, { status: 400 })
    }

    // Save feedback
    const feedback = loadFeedback()
    feedback.push({
      job_id,
      decision,
      timestamp: new Date().toISOString(),
      job,
    })
    saveFeedback(feedback)

    // Update preferences if job data provided
    if (job) {
      const prefs = loadPreferences()
      prefs.total[decision]++

      // Tags
      if (Array.isArray(job.tags)) {
        for (const tag of job.tags) {
          incrementPref(prefs.tags, String(tag), decision)
        }
      }

      // Source
      incrementPref(prefs.sources, String(job.source || ''), decision)

      // Location
      incrementPref(prefs.locations, String(job.location || ''), decision)

      // Job type
      if (job.job_type) {
        incrementPref(prefs.job_types, String(job.job_type), decision)
      }

      // Remote
      if (job.is_remote) {
        prefs.is_remote[decision]++
      }

      savePreferences(prefs)
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Feedback error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
