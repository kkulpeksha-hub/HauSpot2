'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { matchApi } from '@/lib/api'
import type { MatchListItem } from '@/types'

const MY_DOG_ID = 1

export default function ChatMatchPage({ params }: { params: { matchId: string } }) {
  const router = useRouter()
  const matchId = parseInt(params.matchId)
  const [match, setMatch] = useState<MatchListItem | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    matchApi.list().then(matches => {
      const found = matches.find(m => m.id === matchId)
      if (found) setMatch(found); else setError(true)
    }).catch(() => setError(true))
  }, [matchId])

  if (error) return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC', gap: 16, padding: 32, textAlign: 'center' }}>
      <span style={{ fontSize: 48 }}>🐾</span>
      <p style={{ color: '#64748B', fontSize: 16, fontFamily: 'Nunito, sans-serif' }}>Nie znaleziono rozmowy</p>
      <Link href="/chat" style={{ color: '#F97316', fontWeight: 700, fontSize: 14 }}>← Wróć do czatów</Link>
    </div>
  )

  if (!match) return (
    <div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC' }}>
      <div style={{ width: 32, height: 32, border: '3px solid #F97316', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
    </div>
  )

  const partnerDog = match.dog_from.id === MY_DOG_ID ? match.dog_to : match.dog_from

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: '#F8FAFC' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', flexShrink: 0, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
        <button onClick={() => router.back()} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B', fontSize: 22, padding: 4, lineHeight: 1 }}>←</button>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#F1F5F9', overflow: 'hidden', border: '2px solid #F97316' }}>
          {partnerDog.photo_url ? <img src={partnerDog.photo_url} alt={partnerDog.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>🐕</span>}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#0F172A', fontFamily: 'Nunito, sans-serif' }}>{partnerDog.name}</div>
          <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'Nunito, sans-serif' }}>{partnerDog.breed ?? 'Pies'}</div>
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <ChatWindow match={match} myDogId={MY_DOG_ID} />
      </div>
    </div>
  )
}
