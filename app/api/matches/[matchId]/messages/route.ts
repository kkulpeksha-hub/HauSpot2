import { NextResponse } from 'next/server'
import { MOCK_MESSAGES } from '@/lib/mock-data'
import type { MessagePublic } from '@/types'

const inMemoryMessages: Record<number, MessagePublic[]> = {}

export async function GET(_req: Request, { params }: { params: { matchId: string } }) {
  const id = parseInt(params.matchId)
  const msgs = inMemoryMessages[id] ?? MOCK_MESSAGES[id] ?? []
  return NextResponse.json(msgs)
}

export async function POST(req: Request, { params }: { params: { matchId: string } }) {
  const id = parseInt(params.matchId)
  const { content, sender_dog_id } = await req.json()
  const msg: MessagePublic = { id: Date.now(), match_id: id, sender_dog_id, content, is_read: false, created_at: new Date().toISOString() }
  if (!inMemoryMessages[id]) inMemoryMessages[id] = [...(MOCK_MESSAGES[id] ?? [])]
  inMemoryMessages[id].push(msg)
  return NextResponse.json(msg)
}