'use client'
import { useState, useEffect } from 'react'
import { AppShell } from '@/components/layout/BottomNav'
import { ChatList } from '@/components/chat/ChatList'
import { matchApi } from '@/lib/api'
import type { MatchListItem } from '@/types'

const MY_DOG_ID = 1

export default function ChatPage() {
  const [matches, setMatches] = useState<MatchListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    matchApi.list().then(data => { setMatches(data); setIsLoading(false) }).catch(() => setIsLoading(false))
  }, [])

  const totalUnread = matches.reduce((s, m) => s + m.unread_count, 0)

  return (
    <AppShell badge={{ '/chat': totalUnread }}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F8FAFC' }}>
        <div style={{ padding: '16px 16px 12px', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', flexShrink: 0, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          <h1 style={{ fontSize: 20, fontWeight: 900, color: '#0F172A', fontFamily: 'Nunito, sans-serif' }}>Czaty 💬</h1>
          {totalUnread > 0 && <p style={{ fontSize: 12, color: '#F97316', marginTop: 2, fontFamily: 'Nunito, sans-serif' }}>{totalUnread} nieprzeczytanych</p>}
        </div>
        <ChatList matches={matches} myDogId={MY_DOG_ID} isLoading={isLoading} />
      </div>
    </AppShell>
  )
}
