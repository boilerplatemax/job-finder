import { NextResponse } from 'next/server'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

const PREFERENCES_FILE = join(process.cwd(), 'data', 'preferences.json')

export async function GET() {
  try {
    if (!existsSync(PREFERENCES_FILE)) {
      return NextResponse.json({ tags: {}, sources: {}, locations: {}, job_types: {}, is_remote: { accepted: 0, rejected: 0 }, total: { accepted: 0, rejected: 0 } })
    }
    const raw = readFileSync(PREFERENCES_FILE, 'utf-8')
    return NextResponse.json(JSON.parse(raw))
  } catch {
    return NextResponse.json({ tags: {}, sources: {}, locations: {}, job_types: {}, is_remote: { accepted: 0, rejected: 0 }, total: { accepted: 0, rejected: 0 } })
  }
}
