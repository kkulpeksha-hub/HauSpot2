'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import type { MessagePublic, WSEnvelope } from '@/types'
import { matchApi } from '@/lib/api'

export type WSStatus = 'connecting' | 'connected' | 'disconnected' | 'polling'

interface UseWebSocketOptions {
  matchId: number
  myDogId: number
  wsUrl?: string
  onMessage?: (msg: MessagePublic) => void
}

interface UseWebSocketReturn {
  messages: MessagePublic[]
  status: WSStatus
  isPartnerTyping: boolean
  sendMessage: (content: string) => Promise<void>
  sendTyping: (isTyping: boolean) => void
}

const WS_BASE = process.env.NEXT_PUBLIC_WS_URL ?? ''
const TYPING_TIMEOUT_MS = 3000
const POLL_INTERVAL_MS = 2000

export function useWebSocket({ matchId, myDogId, onMessage }: UseWebSocketOptions): UseWebSocketReturn {
  const [messages, setMessages] = useState<MessagePublic[]>([])
  const [status, setStatus] = useState<WSStatus>('connecting')
  const [isPartnerTyping, setIsPartnerTyping] = useState(false)

  const wsRef           = useRef<WebSocket | null>(null)
  const pollRef         = useRef<ReturnType<typeof setInterval> | null>(null)
  const typingTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastMsgIdRef    = useRef<number>(0)
  const mountedRef      = useRef(true)

  // ── Load initial messages ─────────────────────────────────────────────────

  useEffect(() => {
    matchApi.messages(matchId).then(msgs => {
      if (!mountedRef.current) return
      setMessages(msgs)
      if (msgs.length) lastMsgIdRef.current = msgs[msgs.length - 1].id
    }).catch(console.warn)
  }, [matchId])

  // ── WebSocket setup with polling fallback ─────────────────────────────────

  const startPolling = useCallback(() => {
    setStatus('polling')
    if (pollRef.current) return
    pollRef.current = setInterval(async () => {
      try {
        const msgs = await matchApi.messages(matchId)
        if (!mountedRef.current) return
        const newMsgs = msgs.filter(m => m.id > lastMsgIdRef.current && m.sender_dog_id !== myDogId)
        if (newMsgs.length) {
          lastMsgIdRef.current = newMsgs[newMsgs.length - 1].id
          setMessages(prev => [...prev, ...newMsgs])
          newMsgs.forEach(m => onMessage?.(m))
        }
      } catch { /* ignore polling errors */ }
    }, POLL_INTERVAL_MS)
  }, [matchId, myDogId, onMessage])

  const connectWS = useCallback(() => {
    if (!WS_BASE) { startPolling(); return }

    const ws = new WebSocket(`${WS_BASE}/ws/chat/${matchId}`)
    wsRef.current = ws

    const connectTimeout = setTimeout(() => {
      if (ws.readyState !== WebSocket.OPEN) {
        ws.close()
        startPolling()
      }
    }, 3000)

    ws.onopen = () => {
      clearTimeout(connectTimeout)
      if (!mountedRef.current) return
      setStatus('connected')
    }

    ws.onmessage = (event) => {
      try {
        const envelope: WSEnvelope = JSON.parse(event.data)
        if (!mountedRef.current) return

        if (envelope.type === 'chat_message') {
          const msg = envelope.payload as unknown as MessagePublic
          if (msg.sender_dog_id !== myDogId) {
            setMessages(prev => [...prev, msg])
            onMessage?.(msg)
            lastMsgIdRef.current = msg.id
          }
        } else if (envelope.type === 'typing_start' && envelope.sender_dog_id !== myDogId) {
          setIsPartnerTyping(true)
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
          typingTimerRef.current = setTimeout(() => setIsPartnerTyping(false), TYPING_TIMEOUT_MS)
        } else if (envelope.type === 'typing_stop' && envelope.sender_dog_id !== myDogId) {
          setIsPartnerTyping(false)
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
        }
      } catch { /* malformed message */ }
    }

    ws.onclose = () => {
      clearTimeout(connectTimeout)
      if (!mountedRef.current) return
      // Auto reconnect with polling fallback
      setTimeout(() => {
        if (mountedRef.current) startPolling()
      }, 1000)
    }

    ws.onerror = () => {
      clearTimeout(connectTimeout)
      ws.close()
    }
  }, [matchId, myDogId, onMessage, startPolling])

  useEffect(() => {
    mountedRef.current = true
    connectWS()
    return () => {
      mountedRef.current = false
      wsRef.current?.close()
      if (pollRef.current) clearInterval(pollRef.current)
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    }
  }, [connectWS])

  // ── Send message ──────────────────────────────────────────────────────────

  const sendMessage = useCallback(async (content: string) => {
    const optimistic: MessagePublic = {
      id: Date.now(), match_id: matchId, sender_dog_id: myDogId,
      content, is_read: false, created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, optimistic])

    // Try WebSocket first
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const envelope: WSEnvelope = {
        type: 'chat_message',
        payload: { content },
        sender_dog_id: myDogId, match_id: matchId,
        timestamp: new Date().toISOString(),
      }
      wsRef.current.send(JSON.stringify(envelope))
    }

    // Always persist via HTTP (idempotent with WS)
    try {
      await matchApi.sendMessage(matchId, content, myDogId)
    } catch { /* optimistic already added */ }
  }, [matchId, myDogId])

  // ── Send typing indicator ─────────────────────────────────────────────────

  const sendTyping = useCallback((isTyping: boolean) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return
    wsRef.current.send(JSON.stringify({
      type: isTyping ? 'typing_start' : 'typing_stop',
      payload: {}, sender_dog_id: myDogId, match_id: matchId,
    }))
  }, [matchId, myDogId])

  return { messages, status, isPartnerTyping, sendMessage, sendTyping }
}
