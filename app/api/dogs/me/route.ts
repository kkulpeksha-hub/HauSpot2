import { NextResponse } from 'next/server'
import { MOCK_MY_DOG } from '@/lib/mock-data'
export async function GET() { return NextResponse.json([MOCK_MY_DOG]) }