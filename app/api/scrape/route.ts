import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { createClient } from '@supabase/supabase-js'

const JOBS_FILE = join(process.cwd(), '..', 'job-finder', 'data', 'jobs.json')

export async function POST() {
  try {
    // Read jobs from the local JSON store (populated by the Python scraper)
    if (!existsSync(JOBS_FILE)) {
      return NextResponse.json({ error: 'No jobs.json found. Run the Python scraper first.' }, { status: 404 })
    }

    const raw = readFileSync(JOBS_FILE, 'utf-8')
    const jobs = JSON.parse(raw)

    // If Supabase is configured, push jobs there
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (url && key) {
      const supabase = createClient(url, key)
      
      // Upsert all jobs (id is the primary key, so duplicates are updated)
      const { error } = await supabase
        .from('jobs')
        .upsert(
          jobs.map((j: Record<string, unknown>) => ({
            ...j,
            posted_date: j.posted_date || null,
          })),
          { onConflict: 'id' }
        )

      if (error) {
        console.error('Supabase upsert error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ 
        ok: true, 
        synced: jobs.length,
        message: `Synced ${jobs.length} jobs to Supabase` 
      })
    }

    return NextResponse.json({ 
      ok: true, 
      local: jobs.length,
      message: `${jobs.length} jobs available locally (Supabase not configured)` 
    })
  } catch (error) {
    console.error('Scrape sync error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
