'use client'
import Link from 'next/link'
import type { MatchListItem } from '@/types'

function timeAgo(iso: string | null): string {
  if (!iso) return ''
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'teraz'; if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`; return `${Math.floor(hrs / 24)}d`
}

export function ChatList({ matches, myDogId, isLoading }: { matches: MatchListItem[]; myDogId: number; isLoading?: boolean }) {
  if (isLoading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {[1,2,3].map(i => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid #F1F5F9' }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#F1F5F9', animation: 'pulse 1.5s ease-in-out infinite' }} />
            <div style={{ flex: 1 }}>
              <div style={{ height: 14, width: 80, background: '#F1F5F9', borderRadius: 8, marginBottom: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
              <div style={{ height: 11, width: 140, background: '#F1F5F9', borderRadius: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
            </div>
          </div>
        ))}
      </div>
    )
  }
  if (matches.length === 0) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32, color: '#94A3B8', textAlign: 'center' }}>
        <span style={{ fontSize: 56 }}>🐾</span>
        <p style={{ fontSize: 16, fontWeight: 800, color: '#64748B' }}>Brak dopasowań</p>
        <p style={{ fontSize: 13 }}>Przejdź do sekcji Znajdź i swipe'uj psy w pobliżu!</p>
        <Link href="/match" style={{ background: '#F97316', color: '#fff', padding: '10px 24px', borderRadius: 12, textDecoration: 'none', fontWeight: 700, fontSize: 14 }}>Znajdź psy 🐕</Link>
      </div>
    )
  }
  return (
    <div style={{ overflowY: 'auto', flex: 1 }}>
      {matches.map(match => {
        const partner = match.dog_from.id === myDogId ? match.dog_to : match.dog_from
        const hasUnread = match.unread_count > 0
        return (
          <Link key={match.id} href={`/chat/${match.id}`} style={{ textDecoration: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: hasUnread ? 'rgba(249,115,22,0.04)' : '#FFFFFF', borderBottom: '1px solid #F1F5F9', transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
              onMouseLeave={e => (e.currentTarget.style.background = hasUnread ? 'rgba(249,115,22,0.04)' : '#FFFFFF')}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#F1F5F9', overflow: 'hidden', border: `2px solid ${hasUnread ? '#F97316' : '#E2E8F0'}` }}>
                  {partner.photo_url ? <img src={partner.photo_url} alt={partner.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>🐕</span>}
                </div>
                {hasUnread && <span style={{ position: 'absolute', top: -2, right: -2, background: '#F97316', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, border: '2px solid #FFFFFF' }}>{match.unread_count}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                  <span style={{ fontWeight: hasUnread ? 800 : 600, fontSize: 15, color: '#0F172A' }}>{partner.name}</span>
                  <span style={{ fontSize: 11, color: '#94A3B8' }}>{timeAgo(match.last_message_at)}</span>
                </div>
                <p style={{ fontSize: 12, color: hasUnread ? '#334155' : '#94A3B8', fontWeight: hasUnread ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {match.last_message ?? `🐾 Dopasowanie! Napisz do ${partner.name}`}
                </p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ color: '#CBD5E1', flexShrink: 0 }}><path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
