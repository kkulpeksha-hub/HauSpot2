'use client'
/**
 * DogCard — pojedyncza karta psa w Dog-Tinder
 *
 * Renderuje kartę z:
 *  • Zdjęciem psa jako tło (gradient overlay na dole)
 *  • Imieniem, rasą, wiekiem, wagą, odległością, poziomem energii
 *  • Wskaźnikiem kierunku swipe (serce / X) wyświetlanym podczas przeciągania
 *
 * Animacje (framer-motion):
 *  • drag na osi X
 *  • Rotacja proporcjonalna do przesunięcia
 *  • Fade wskaźnika LIKE/NOPE zależny od kierunku
 *
 * Karta reaguje na:
 *  • Przeciągnięcie > SWIPE_THRESHOLD → wywołuje onSwipe
 *  • Kliknięcie (tap bez drag) → wywołuje onExpand (szczegóły psa)
 */

import { useRef } from 'react'
import {
  motion,
  useMotionValue,
  useTransform,
  useAnimation,
  type PanInfo,
} from 'framer-motion'
import type { DogNearby } from '@/types'
import { COLORS } from '@/lib/constants'

// ── Stałe ─────────────────────────────────────────────────────────────────────

/** Minimalne przesunięcie [px] traktowane jako intencjonalny swipe */
const SWIPE_THRESHOLD = 120

/** Prędkość [px/s] wystarczająca do swipe'a nawet bez threshold */
const SWIPE_VELOCITY  = 500

// ── Typy ──────────────────────────────────────────────────────────────────────

export type SwipeDirection = 'like' | 'dislike'

interface DogCardProps {
  dog:       DogNearby
  /** true = ta karta jest na wierzchu stosu */
  isTop:     boolean
  /** Indeks w stosie (0 = wierzch) */
  stackIndex: number
  onSwipe:   (dogId: number, direction: SwipeDirection) => void
  onExpand?: (dog: DogNearby) => void
}

// ── Pomocniki ──────────────────────────────────────────────────────────────────

function formatDistance(m: number): string {
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`
}

function EnergyDots({ level }: { level: number }) {
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          style={{
            width:        8,
            height:       8,
            borderRadius: '50%',
            background:   i < level ? COLORS.orange : 'rgba(255,255,255,0.2)',
            transition:   'background 0.2s',
          }}
        />
      ))}
    </div>
  )
}

// ── Komponent ─────────────────────────────────────────────────────────────────

export function DogCard({ dog, isTop, stackIndex, onSwipe, onExpand }: DogCardProps) {
  const controls = useAnimation()
  const x        = useMotionValue(0)
  const dragStartX = useRef(0)

  // Transformacje na podstawie pozycji X
  const rotate     = useTransform(x, [-300, 0, 300], [-18, 0, 18])
  const likeOpacity  = useTransform(x, [20, 100],  [0, 1])
  const nopeOpacity  = useTransform(x, [-100, -20], [1, 0])
  const cardOpacity  = useTransform(x, [-300, -200, 0, 200, 300], [0.5, 1, 1, 1, 0.5])

  // Przeskalowanie kart pod spodem
  const scale = isTop ? 1 : Math.max(0.88, 1 - stackIndex * 0.04)
  const translateY = isTop ? 0 : stackIndex * -10

  const handleDragEnd = async (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const absX     = Math.abs(info.offset.x)
    const absVel   = Math.abs(info.velocity.x)
    const isSwipe  = absX > SWIPE_THRESHOLD || absVel > SWIPE_VELOCITY
    const direction: SwipeDirection = info.offset.x > 0 ? 'like' : 'dislike'

    if (isSwipe) {
      const exitX = info.offset.x > 0 ? 600 : -600
      await controls.start({
        x:       exitX,
        opacity: 0,
        transition: { duration: 0.35, ease: [0.36, 0.07, 0.19, 0.97] },
      })
      onSwipe(dog.id, direction)
    } else {
      // Wróć na miejsce
      controls.start({
        x:       0,
        rotate:  0,
        transition: { type: 'spring', stiffness: 300, damping: 20 },
      })
    }
  }

  const handleTap = () => {
    if (Math.abs(dragStartX.current) < 5) {
      onExpand?.(dog)
    }
  }

  const photoFallback = `https://api.dicebear.com/7.x/shapes/svg?seed=${dog.name}&backgroundColor=1e293b`

  return (
    <motion.div
      style={{
        position:     'absolute',
        inset:        0,
        x,
        rotate,
        opacity:      cardOpacity,
        scale,
        translateY,
        cursor:       isTop ? 'grab' : 'default',
        transformOrigin: 'bottom center',
        zIndex:       10 - stackIndex,
      }}
      animate={controls}
      drag={isTop ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.8}
      onDragStart={(_, info) => { dragStartX.current = info.point.x }}
      onDragEnd={handleDragEnd}
      onTap={isTop ? handleTap : undefined}
      whileDrag={{ cursor: 'grabbing' }}
    >
      {/* ── Karta ────────────────────────────────────────────────────────── */}
      <div
        style={{
          width:        '100%',
          height:       '100%',
          borderRadius: 20,
          overflow:     'hidden',
          background:   '#F1F5F9',
          border:       '1px solid #334155',
          boxShadow:    isTop
            ? '0 24px 60px rgba(0,0,0,0.6), 0 8px 20px rgba(0,0,0,0.4)'
            : '0 8px 20px rgba(0,0,0,0.3)',
          position:     'relative',
          userSelect:   'none',
          WebkitUserSelect: 'none',
        }}
      >
        {/* Zdjęcie */}
        <img
          src={dog.photo_url ?? photoFallback}
          alt={dog.name}
          style={{
            width:      '100%',
            height:     '100%',
            objectFit:  'cover',
            display:    'block',
            pointerEvents: 'none',
          }}
          draggable={false}
        />

        {/* Gradient overlay */}
        <div
          style={{
            position:   'absolute',
            inset:      0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 45%, transparent 70%)',
          }}
        />

        {/* Odznaka odległości (góra prawy) */}
        <div
          style={{
            position:     'absolute',
            top:          14,
            right:        14,
            background:   'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(8px)',
            borderRadius: 20,
            padding:      '4px 10px',
            fontSize:     12,
            fontWeight:   700,
            color:        '#F1F5F9',
            fontFamily:   'Nunito, sans-serif',
            border:       '1px solid rgba(255,255,255,0.1)',
          }}
        >
          📍 {formatDistance(dog.distance_m)}
        </div>

        {/* Wskaźnik LIKE */}
        {isTop && (
          <motion.div
            style={{
              position:     'absolute',
              top:          24,
              left:         20,
              opacity:      likeOpacity,
              border:       '3px solid #10B981',
              borderRadius: 8,
              padding:      '4px 12px',
              color:        '#10B981',
              fontSize:     28,
              fontWeight:   900,
              fontFamily:   'Nunito, sans-serif',
              letterSpacing: 2,
              transform:    'rotate(-20deg)',
              textShadow:   '0 0 20px rgba(16,185,129,0.5)',
            }}
          >
            ŁAPA 🐾
          </motion.div>
        )}

        {/* Wskaźnik NOPE */}
        {isTop && (
          <motion.div
            style={{
              position:     'absolute',
              top:          24,
              right:        20,
              opacity:      nopeOpacity,
              border:       '3px solid #EF4444',
              borderRadius: 8,
              padding:      '4px 12px',
              color:        '#EF4444',
              fontSize:     28,
              fontWeight:   900,
              fontFamily:   'Nunito, sans-serif',
              letterSpacing: 2,
              transform:    'rotate(20deg)',
              textShadow:   '0 0 20px rgba(239,68,68,0.5)',
            }}
          >
            POMIŃ ✕
          </motion.div>
        )}

        {/* Info na dole */}
        <div
          style={{
            position: 'absolute',
            bottom:   0,
            left:     0,
            right:    0,
            padding:  '20px 20px 24px',
          }}
        >
          {/* Imię + wiek */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
            <h2 style={{
              margin:      0,
              fontSize:    28,
              fontWeight:  900,
              color:       '#F1F5F9',
              fontFamily:  'Nunito, sans-serif',
              lineHeight:  1,
            }}>
              {dog.name}
            </h2>
            {dog.age != null && (
              <span style={{
                fontSize:   18,
                color:      '#94A3B8',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 600,
              }}>
                {dog.age} {dog.age === 1 ? 'rok' : dog.age < 5 ? 'lata' : 'lat'}
              </span>
            )}
          </div>

          {/* Rasa */}
          {dog.breed && (
            <p style={{
              margin:     '0 0 10px',
              fontSize:   14,
              color:      '#CBD5E1',
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 600,
            }}>
              {dog.breed}
              {dog.weight_kg != null && (
                <span style={{ color: '#94A3B8' }}> · {dog.weight_kg} kg</span>
              )}
            </p>
          )}

          {/* Bio */}
          {dog.bio && (
            <p style={{
              margin:        '0 0 10px',
              fontSize:      13,
              color:         '#94A3B8',
              fontFamily:    'Nunito, sans-serif',
              lineHeight:    1.4,
              display:       '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow:      'hidden',
            }}>
              {dog.bio}
            </p>
          )}

          {/* Poziom energii */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'Nunito, sans-serif' }}>
              Energia
            </span>
            <EnergyDots level={dog.energy_level} />
            {dog.energy_label && (
              <span style={{
                fontSize:     11,
                color:        COLORS.orange,
                fontFamily:   'Nunito, sans-serif',
                fontWeight:   700,
                background:   'rgba(249,115,22,0.15)',
                borderRadius: 4,
                padding:      '2px 6px',
              }}>
                {dog.energy_label}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
