#!/usr/bin/env node
/**
 * Sync jobs from local jobs.json to Supabase.
 * Usage: node scripts/sync-to-supabase.js
 * 
 * Requires .env.local with:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY (or SUPABASE_SERVICE_ROLE_KEY)
 */

const fs = require('fs')
const path = require('path')

// Load env from .env.local
const envPath = path.join(__dirname, '..', '.env.local')
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8')
  for (const line of envContent.split('\n')) {
    const match = line.match(/^([^#=]+)=(.*)$/)
    if (match) process.env[match[1].trim()] = match[2].trim()
  }
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing SUPABASE_URL or key in .env.local')
  process.exit(1)
}

const JOBS_FILE = path.join(__dirname, '..', '..', 'job-finder', 'data', 'jobs.json')

async function main() {
  if (!fs.existsSync(JOBS_FILE)) {
    console.error('No jobs.json found at:', JOBS_FILE)
    console.log('Run the Python scraper first to generate jobs.')
    process.exit(1)
  }

  const jobs = JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'))
  console.log(`Found ${jobs.length} jobs in local store`)

  // Batch upsert in chunks of 100
  const BATCH_SIZE = 100
  let synced = 0

  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    const batch = jobs.slice(i, i + BATCH_SIZE).map(j => ({
      ...j,
      posted_date: j.posted_date || null,
    }))

    const res = await fetch(`${SUPABASE_URL}/rest/v1/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Prefer': 'resolution=merge-duplicates',
      },
      body: JSON.stringify(batch),
    })

    if (!res.ok) {
      const err = await res.text()
      console.error(`Batch ${i}-${i + batch.length} failed:`, err)
    } else {
      synced += batch.length
      console.log(`Synced ${synced}/${jobs.length}`)
    }
  }

  console.log(`Done! ${synced} jobs synced to Supabase.`)
}

main().catch(console.error)
