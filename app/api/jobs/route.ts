import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

const JOBS_FILE = join(process.cwd(), '..', 'job-finder', 'data', 'jobs.json')

export async function GET() {
  try {
    if (!existsSync(JOBS_FILE)) {
      return NextResponse.json([])
    }
    const raw = readFileSync(JOBS_FILE, 'utf-8')
    const jobs = JSON.parse(raw)
    return NextResponse.json(jobs)
  } catch (error) {
    console.error('Failed to read jobs.json:', error)
    return NextResponse.json([])
  }
}
