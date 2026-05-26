import { NextResponse } from 'next/server'
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  return NextResponse.json({ id: parseInt(params.id), confirmed_count: 1 })
}