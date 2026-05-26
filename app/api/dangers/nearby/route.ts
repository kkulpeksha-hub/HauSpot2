import { NextResponse } from 'next/server'
import { MOCK_DANGERS } from '@/lib/mock-data'
export async function GET() { return NextResponse.json({ dangers: MOCK_DANGERS, total: MOCK_DANGERS.length }) }
export async function POST(req: Request) {
  const body = await req.json()
  return NextResponse.json({ id: Date.now(), confirmed_count: 0, expires_at: new Date(Date.now()+172800000).toISOString(), created_at: new Date().toISOString(), alert_radius_m: 500, ...body })
}