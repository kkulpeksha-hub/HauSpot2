import { NextResponse } from 'next/server'
export async function POST(req: Request) {
  const { email, display_name } = await req.json()
  return NextResponse.json({ access_token: `demo_${Date.now()}`, token_type: 'bearer', expires_in: 86400, user: { id: 1, email, display_name: display_name ?? email.split('@')[0], avatar_url: null, is_verified: false } })
}