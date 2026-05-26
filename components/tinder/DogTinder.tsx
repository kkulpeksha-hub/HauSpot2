'use client'
/**
 * DogTinder — główny komponent Dog-Tinder
 *
 * Stacked card UI z animacjami swipe (framer-motion).
 * Wiernie odwzorowuje design system HauSpot:
 *  • dark background #F8FAFC
 *  • hau-orange #F97316 akcenty
 *  • font Nunito
 *
 * Kompozycja:
 *  useDogTinder()   → dane i logika
 *  DogCard[]        → stos kart (drag + animacje)
 *  TinderControls   → przyciski ❌/🐾
 *  MatchModal       → modal celebracji
 *  DogDetailSheet   → bottom sheet ze szczegółami
 *  TinderEmptyState → brak psów
 */

import { useState, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

import { DogCard, type SwipeDirection } from './DogCard'
import { MatchModal }                   from './MatchModal'
import { TinderControls, TinderEmptyState, DogDetailSheet } from './TinderControls'
import { useDogTinder }                 from '@/hooks/useDogTinder'
import type { DogNearby }               from '@/types'
import { COLORS }                       from '@/lib/constants'

// ── Typy ──────────────────────────────────────────────────────────────────────

interface DogTinderProps {
  /** GPS — pobieramy psy w promieniu; null = demo (Warszawa centrum) */
  position?: { lat: number; lng: number } | null
}

// ── Komponent ─────────────────────────────────────────────────────────────────

export function DogTinder({ position = null }: DogTinderProps) {
  const router = useRouter()

  const {
    stack,
    isLoading,
    error,
    pendingMatch,
    isFetching,
    swipeCard,
    clearMatch,
    refresh,
    myDog,
  } = useDogTinder(position ?? null)

  // Bottom sheet ze szczegółami psa
  const [expandedDog, setExpandedDog] = useState<DogNearby | null>(null)

  // Ref na programatyczny swipe (przyciski ❌/🐾)
  // Przekazujemy settery do DogCard przez imperatorskie wywołanie swipeCard
  const topCardId = stack[0]?.id ?? null

  const handleSwipe = useCallback(async (dogId: number, direction: SwipeDirection) => {
    await swipeCard(dogId, direction)
  }, [swipeCard])

  const handleLikeButton  = useCallback(() => {
    if (topCardId != null) swipeCard(topCardId, 'like')
  }, [topCardId, swipeCard])

  const handleDislikeButton = useCallback(() => {
    if (topCardId != null) swipeCard(topCardId, 'dislike')
  }, [topCardId, swipeCard])

  const handleChat = useCallback((matchId: number) => {
    clearMatch()
    router.push(`/chat/${matchId}`)
  }, [clearMatch, router])

  // ── Render loading skeleton ────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div style={{
        flex:           1,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            16,
        background:     '#F8FAFC',
        fontFamily:     'Nunito, sans-serif',
      }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          style={{ fontSize: 40 }}
        >
          🐾
        </motion.div>
        <p style={{ color: '#94A3B8', fontSize: 15, margin: 0 }}>
          Szukam psów w pobliżu…
        </p>
      </div>
    )
  }

  // ── Render błędu ──────────────────────────────────────────────────────────

  if (error) {
    return (
      <div style={{
        flex:           1,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        justifyContent: 'center',
        gap:            12,
        padding:        24,
        textAlign:      'center',
        fontFamily:     'Nunito, sans-serif',
      }}>
        <span style={{ fontSize: 40 }}>⚠️</span>
        <p style={{ color: '#EF4444', fontSize: 14, margin: 0 }}>{error}</p>
        <button
          onClick={refresh}
          style={{
            padding:      '10px 24px',
            borderRadius: 10,
            border:       'none',
            background:   COLORS.orange,
            color:        'white',
            fontWeight:   700,
            fontFamily:   'Nunito, sans-serif',
            cursor:       'pointer',
          }}
        >
          Spróbuj ponownie
        </button>
      </div>
    )
  }

  // ── Główny render ─────────────────────────────────────────────────────────

  return (
    <div style={{
      display:        'flex',
      flexDirection:  'column',
      height:         '100%',
      background:     '#F8FAFC',
      fontFamily:     'Nunito, sans-serif',
      userSelect:     'none',
    }}>

      {/* ── Nagłówek ──────────────────────────────────────────────────────── */}
      <div style={{
        display:        'flex',
        justifyContent: 'space-between',
        alignItems:     'center',
        padding:        '12px 20px 8px',
        flexShrink:     0,
      }}>
        <div>
          <h1 style={{
            margin:     0,
            fontSize:   22,
            fontWeight: 900,
            color:      '#F1F5F9',
            lineHeight: 1,
          }}>
            Poznajcie się 🐾
          </h1>
          <p style={{
            margin:  '2px 0 0',
            fontSize: 12,
            color:   '#64748B',
          }}>
            {stack.length > 0
              ? `${stack.length} ${stack.length === 1 ? 'pies' : 'psów'} w pobliżu`
              : 'Brak nowych psów'
            }
          </p>
        </div>

        {/* Wskaźnik ładowania */}
        {isFetching && (
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{
              background:   'rgba(249,115,22,0.15)',
              borderRadius: 8,
              padding:      '4px 10px',
              fontSize:     11,
              color:        COLORS.orange,
              fontWeight:   700,
            }}
          >
            Szukam…
          </motion.div>
        )}
      </div>

      {/* ── Stos kart ─────────────────────────────────────────────────────── */}
      {stack.length > 0 ? (
        <>
          <div style={{
            flex:     1,
            position: 'relative',
            margin:   '0 16px',
            minHeight: 0,
          }}>
            <AnimatePresence mode="popLayout">
              {stack.slice(0, 3).map((dog, index) => (
                <DogCard
                  key={dog.id}
                  dog={dog}
                  isTop={index === 0}
                  stackIndex={index}
                  onSwipe={handleSwipe}
                  onExpand={(d) => setExpandedDog(d)}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* ── Przyciski akcji ─────────────────────────────────────────── */}
          <div style={{ padding: '12px 20px 20px', flexShrink: 0 }}>
            <TinderControls
              onDislike={handleDislikeButton}
              onLike={handleLikeButton}
              disabled={stack.length === 0}
            />

            {/* Podpowiedź swipe */}
            <p style={{
              margin:    '10px 0 0',
              textAlign: 'center',
              fontSize:  11,
              color:     '#E2E8F0',
            }}>
              ← Przesuń w lewo, żeby pominąć · Przesuń w prawo, żeby dać łapę →
            </p>
          </div>
        </>
      ) : (
        <TinderEmptyState onRefresh={refresh} isLoading={isFetching} />
      )}

      {/* ── Modal matcha ──────────────────────────────────────────────────── */}
      {pendingMatch && myDog && (
        <MatchModal
          isOpen={true}
          myDog={myDog}
          matchedDog={pendingMatch.matchedDog}
          matchId={pendingMatch.matchId}
          onChat={handleChat}
          onClose={clearMatch}
        />
      )}

      {/* ── Sheet szczegółów psa ──────────────────────────────────────────── */}
      <AnimatePresence>
        {expandedDog && (
          <DogDetailSheet
            dog={expandedDog}
            onClose={() => setExpandedDog(null)}
            onLike={(id) => swipeCard(id, 'like')}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
