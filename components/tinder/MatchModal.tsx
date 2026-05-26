'use client'
/**
 * MatchModal — modal celebracji dopasowania
 *
 * Wyświetlany gdy API POST /swipe zwróci is_match: true.
 * Animacje framer-motion:
 *  • Zdjęcia psów "wlatują" z obu stron
 *  • Serce pulsuje i wybucha confetti (CSS particles)
 *  • Przycisk CTA "Napisz!" otwiera czat
 */


import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { DogNearby, DogPublic } from '@/types'
import { COLORS } from '@/lib/constants'

interface MatchModalProps {
  isOpen:      boolean
  myDog:       DogPublic
  matchedDog:  DogNearby
  matchId:     number
  onChat:      (matchId: number) => void
  onClose:     () => void
}

// ── Particle confetti (CSS-only) ──────────────────────────────────────────────

function Confetti() {
  const particles = Array.from({ length: 18 }, (_, i) => ({
    id:    i,
    color: [COLORS.orange, '#10B981', '#3B82F6', '#F59E0B', '#EC4899'][i % 5],
    x:     (Math.random() - 0.5) * 320,
    y:     -(Math.random() * 200 + 80),
    rotate: Math.random() * 360,
    delay: Math.random() * 0.4,
    size:  Math.random() * 8 + 5,
  }))

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position:     'absolute',
            top:          '50%',
            left:         '50%',
            width:        p.size,
            height:       p.size,
            borderRadius: Math.random() > 0.5 ? '50%' : 2,
            background:   p.color,
          }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate, scale: 0.3 }}
          transition={{ duration: 1.2, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

// ── Komponent ─────────────────────────────────────────────────────────────────

export function MatchModal({ isOpen, myDog, matchedDog, matchId, onChat, onClose }: MatchModalProps) {
  const myPhoto      = myDog.photo_url     ?? `https://api.dicebear.com/7.x/shapes/svg?seed=${myDog.name}&backgroundColor=1e293b`
  const matchedPhoto = matchedDog.photo_url ?? `https://api.dicebear.com/7.x/shapes/svg?seed=${matchedDog.name}&backgroundColor=1e293b`

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          style={{
            position:        'fixed',
            inset:           0,
            zIndex:          9999,
            display:         'flex',
            alignItems:      'center',
            justifyContent:  'center',
            background:      'rgba(0,0,0,0.85)',
            backdropFilter:  'blur(6px)',
            padding:         24,
          }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 40 }}
            animate={{ scale: 1,   opacity: 1, y: 0 }}
            exit={{ scale: 0.7,    opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background:   '#F8FAFC',
              border:       '1px solid #334155',
              borderRadius: 24,
              padding:      '36px 28px 28px',
              width:        '100%',
              maxWidth:     360,
              textAlign:    'center',
              position:     'relative',
              overflow:     'hidden',
            }}
          >
            <Confetti />

            {/* Aureola tła */}
            <div style={{
              position:     'absolute',
              top:          '30%',
              left:         '50%',
              transform:    'translate(-50%, -50%)',
              width:        240,
              height:       240,
              borderRadius: '50%',
              background:   `radial-gradient(circle, ${COLORS.orange}22 0%, transparent 70%)`,
              pointerEvents: 'none',
            }} />

            {/* Nagłówek */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0,   opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ marginBottom: 6 }}
            >
              <span style={{ fontSize: 36 }}>🐾</span>
            </motion.div>

            <motion.h2
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0,   opacity: 1 }}
              transition={{ delay: 0.3 }}
              style={{
                margin:      '0 0 4px',
                fontSize:    28,
                fontWeight:  900,
                fontFamily:  'Nunito, sans-serif',
                background:  `linear-gradient(135deg, ${COLORS.orange}, #FBBF24)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight:  1.1,
              }}
            >
              To Match!
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              style={{
                margin:     '0 0 28px',
                fontSize:   14,
                color:      '#94A3B8',
                fontFamily: 'Nunito, sans-serif',
              }}
            >
              {myDog.name} i {matchedDog.name} chcą się poznać!
            </motion.p>

            {/* Zdjęcia psów */}
            <div style={{
              display:        'flex',
              justifyContent: 'center',
              alignItems:     'center',
              gap:            0,
              marginBottom:   28,
              position:       'relative',
            }}>
              {/* Mój pies */}
              <motion.div
                initial={{ x: -80, opacity: 0, rotate: -12 }}
                animate={{ x: 0,   opacity: 1, rotate: -6 }}
                transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.2 }}
                style={{
                  width:        100,
                  height:       100,
                  borderRadius: '50%',
                  overflow:     'hidden',
                  border:       `3px solid ${COLORS.orange}`,
                  boxShadow:    `0 8px 24px rgba(249,115,22,0.4)`,
                  zIndex:       2,
                  marginRight:  -20,
                }}
              >
                <img src={myPhoto} alt={myDog.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </motion.div>

              {/* Serce pośrodku */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.4, 1] }}
                transition={{ delay: 0.55, duration: 0.5, ease: 'easeOut' }}
                style={{
                  fontSize:   28,
                  zIndex:     10,
                  position:   'relative',
                  filter:     'drop-shadow(0 0 12px rgba(239,68,68,0.8))',
                }}
              >
                ❤️
              </motion.div>

              {/* Pies dopasowanego */}
              <motion.div
                initial={{ x: 80, opacity: 0, rotate: 12 }}
                animate={{ x: 0,  opacity: 1, rotate: 6 }}
                transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.2 }}
                style={{
                  width:        100,
                  height:       100,
                  borderRadius: '50%',
                  overflow:     'hidden',
                  border:       '3px solid #10B981',
                  boxShadow:    '0 8px 24px rgba(16,185,129,0.4)',
                  zIndex:       2,
                  marginLeft:   -20,
                }}
              >
                <img src={matchedPhoto} alt={matchedDog.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </motion.div>
            </div>

            {/* Imiona */}
            <p style={{
              margin:     '0 0 24px',
              fontSize:   16,
              fontWeight: 800,
              color:      '#F1F5F9',
              fontFamily: 'Nunito, sans-serif',
            }}>
              {myDog.name} 🐾 {matchedDog.name}
            </p>

            {/* Przyciski */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={onClose}
                style={{
                  flex:         1,
                  padding:      '12px 0',
                  borderRadius: 12,
                  border:       '1px solid #334155',
                  background:   'transparent',
                  color:        '#94A3B8',
                  fontSize:     14,
                  fontWeight:   700,
                  fontFamily:   'Nunito, sans-serif',
                  cursor:       'pointer',
                }}
              >
                Wróć do kart
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onChat(matchId)}
                style={{
                  flex:         2,
                  padding:      '12px 0',
                  borderRadius: 12,
                  border:       'none',
                  background:   `linear-gradient(135deg, ${COLORS.orange} 0%, #FBBF24 100%)`,
                  color:        'white',
                  fontSize:     15,
                  fontWeight:   900,
                  fontFamily:   'Nunito, sans-serif',
                  cursor:       'pointer',
                  boxShadow:    '0 6px 20px rgba(249,115,22,0.4)',
                }}
              >
                Napisz! 💬
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
