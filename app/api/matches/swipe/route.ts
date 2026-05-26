import { NextResponse } from 'next/server'
const seenSwipes = new Map<string, string>()
export async function POST(req: Request) {
  const { dog_from_id, dog_to_id, action } = await req.json()
  const key = `${dog_from_id}-${dog_to_id}`
  seenSwipes.set(key, action)
  const isMatch = action === 'like' && Math.random() > 0.4
  return NextResponse.json({ is_match: isMatch, match_id: isMatch ? 99 : null })
}