import { NextResponse } from 'next/server'
export async function POST(req: Request) {
  const body = await req.json()
  return NextResponse.json({ id: Date.now(), confirmed_count: 0, alert_radius_m: 500, expires_at: new Date(Date.now()+172800000).toISOString(), created_at: new Date().toISOString(), ...body })
}