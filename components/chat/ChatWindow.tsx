'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { useWebSocket } from '@/hooks/useWebSocket'
import type { MatchListItem } from '@/types'

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
}
function formatDate(iso: string) {
  const d = new Date(iso), now = new Date()
  const diff = now.getDate() - d.getDate()
  if (diff === 0) return 'Dziś'; if (diff === 1) return 'Wczoraj'
  return d.toLocaleDateString('pl-PL')
}

function StatusBadge({ status }: { status: string }) {
  const cfg = { connected: { color: '#10B981', label: 'połączony' }, polling: { color: '#F97316', label: 'sync' }, connecting: { color: '#F59E0B', label: 'łączenie…' }, disconnected: { color: '#EF4444', label: 'offline' } }[status] ?? { color: '#94A3B8', label: status }
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.color, display: 'inline-block' }} />
      <span style={{ fontSize: 10, color: '#64748B', fontFamily: 'Nunito, sans-serif' }}>{cfg.label}</span>
    </span>
  )
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
      <span style={{ fontSize: 20 }}>🐾</span>
      <div style={{ background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: '18px 18px 18px 4px', padding: '10px 14px', display: 'flex', gap: 4 }}>
        {[0, 1, 2].map(i => (
          <span key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#94A3B8', display: 'inline-block', animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
        ))}
      </div>
    </div>
  )
}

export function ChatWindow({ match, myDogId }: { match: MatchListItem; myDogId: number }) {
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const partnerDog = match.dog_from.id === myDogId ? match.dog_to : match.dog_from
  const { messages, status, isPartnerTyping, sendMessage, sendTyping } = useWebSocket({ matchId: match.id, myDogId })

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, isPartnerTyping])

  const handleInputChange = useCallback((val: string) => {
    setInput(val); sendTyping(true)
    if (typingTimer.current) clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => sendTyping(false), 1500)
  }, [sendTyping])

  const handleSend = useCallback(async () => {
    const content = input.trim()
    if (!content || isSending) return
    setInput(''); setIsSending(true); sendTyping(false)
    try { await sendMessage(content) } finally { setIsSending(false); inputRef.current?.focus() }
  }, [input, isSending, sendMessage, sendTyping])

  const grouped: Array<{ date: string; msgs: typeof messages }> = []
  messages.forEach(msg => {
    const date = formatDate(msg.created_at)
    const last = grouped[grouped.length - 1]
    if (last?.date === date) last.msgs.push(msg)
    else grouped.push({ date, msgs: [msg] })
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#F8FAFC', fontFamily: 'Nunito, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', flexShrink: 0 }}>
        <div style={{ position: 'relative' }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#F1F5F9', overflow: 'hidden', border: '2px solid #F97316' }}>
            {partnerDog.photo_url ? <img src={partnerDog.photo_url} alt={partnerDog.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>🐕</span>}
          </div>
          {isPartnerTyping && <span style={{ position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: '50%', background: '#10B981', border: '2px solid #FFFFFF' }} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#0F172A' }}>{partnerDog.name}</div>
          <div style={{ fontSize: 11, color: '#94A3B8' }}>{partnerDog.breed ?? 'Nieznana rasa'}</div>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {messages.length === 0 && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: '#94A3B8', textAlign: 'center' }}>
            <span style={{ fontSize: 48 }}>🐾</span>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#64748B' }}>Macie dopasowanie!</p>
            <p style={{ fontSize: 12 }}>Napisz do {partnerDog.name} i umówcie się na spacer 🌿</p>
          </div>
        )}
        {grouped.map(({ date, msgs }) => (
          <div key={date}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0 8px' }}>
              <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
              <span style={{ fontSize: 10, color: '#94A3B8', fontWeight: 700 }}>{date}</span>
              <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {msgs.map((msg, i) => {
                const isOwn = msg.sender_dog_id === myDogId
                const prevMsg = i > 0 ? msgs[i - 1] : null
                const showAvatar = !isOwn && (!prevMsg || prevMsg.sender_dog_id !== msg.sender_dog_id)
                return (
                  <div key={msg.id} className="animate-fade-in" style={{ display: 'flex', flexDirection: isOwn ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
                    <div style={{ width: 28, flexShrink: 0 }}>
                      {!isOwn && showAvatar && (
                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#F1F5F9', overflow: 'hidden' }}>
                          {partnerDog.photo_url ? <img src={partnerDog.photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>🐾</span>}
                        </div>
                      )}
                    </div>
                    <div style={{ maxWidth: '72%', display: 'flex', flexDirection: 'column', alignItems: isOwn ? 'flex-end' : 'flex-start' }}>
                      <div className={isOwn ? 'bubble-own' : 'bubble-other'} style={{ padding: '10px 14px', color: isOwn ? '#FFFFFF' : '#0F172A', fontSize: 14, lineHeight: 1.4, wordBreak: 'break-word' }}>
                        {msg.content}
                      </div>
                      <span style={{ fontSize: 10, color: '#94A3B8', marginTop: 2, paddingLeft: 4, paddingRight: 4 }}>
                        {formatTime(msg.created_at)}{isOwn && <span style={{ marginLeft: 4 }}>{msg.is_read ? '✓✓' : '✓'}</span>}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
        {isPartnerTyping && <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}><div style={{ width: 28 }} /><TypingIndicator /></div>}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: '#FFFFFF', borderTop: '1px solid #E2E8F0', flexShrink: 0, paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
        <input
          ref={inputRef} value={input}
          onChange={e => handleInputChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
          placeholder={`Napisz do ${partnerDog.name}…`}
          style={{ flex: 1, background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 24, padding: '10px 18px', color: '#0F172A', fontSize: 14, fontFamily: 'Nunito, sans-serif', outline: 'none' }}
          onFocus={e => (e.target.style.borderColor = '#F97316')}
          onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
        />
        <button onClick={handleSend} disabled={!input.trim() || isSending} style={{ width: 44, height: 44, borderRadius: '50%', background: input.trim() ? 'linear-gradient(135deg, #F97316, #EA580C)' : '#F1F5F9', border: 'none', cursor: input.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, transition: 'all 0.2s', flexShrink: 0 }}>
          {isSending ? <span style={{ width: 18, height: 18, border: '2px solid #F97316', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} /> : <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2" stroke={input.trim() ? 'white' : '#94A3B8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        </button>
      </div>
    </div>
  )
}
