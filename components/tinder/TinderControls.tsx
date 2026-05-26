'use client'
/**
 * TinderControls — przyciski akcji pod stosem kart
 * TinderEmptyState — ekran gdy brak psów do pokazania
 * DogDetailSheet — bottom sheet ze szczegółami psa (po tapnięciu karty)
 */

import { motion } from 'framer-motion'
import type { DogNearby } from '@/types'
import { COLORS } from '@/lib/constants'

// ── ActionButtons ──────────────────────────────────────────────────────────────

interface TinderControlsProps {
  onDislike: () => void
  onLike:    () => void
  disabled?: boolean
  onSuperLike?: () => void
}

export function TinderControls({ onDislike, onLike, disabled, onSuperLike }: TinderControlsProps) {
  return (
    <div style={{
      display:        'flex',
      justifyContent: 'center',
      alignItems:     'center',
      gap:            20,
      padding:        '0 0 8px',
    }}>
      {/* Dislike */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onDislike}
        disabled={disabled}
        style={{
          width:        64,
          height:       64,
          borderRadius: '50%',
          border:       '2px solid #334155',
          background:   '#F1F5F9',
          display:      'flex',
          alignItems:   'center',
          justifyContent: 'center',
          fontSize:     26,
          cursor:       disabled ? 'not-allowed' : 'pointer',
          opacity:      disabled ? 0.4 : 1,
          boxShadow:    '0 4px 16px rgba(0,0,0,0.4)',
          transition:   'border-color 0.2s',
        }}
        onMouseEnter={(e) => {
          if (!disabled) (e.currentTarget as HTMLButtonElement).style.borderColor = '#EF4444'
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.borderColor = '#E2E8F0'
        }}
      >
        ✕
      </motion.button>

      {/* Super-like (opcjonalny) */}
      {onSuperLike && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onSuperLike}
          disabled={disabled}
          style={{
            width:        48,
            height:       48,
            borderRadius: '50%',
            border:       '2px solid #3B82F6',
            background:   '#F1F5F9',
            display:      'flex',
            alignItems:   'center',
            justifyContent: 'center',
            fontSize:     20,
            cursor:       disabled ? 'not-allowed' : 'pointer',
            opacity:      disabled ? 0.4 : 1,
            boxShadow:    '0 4px 12px rgba(59,130,246,0.3)',
          }}
        >
          ⭐
        </motion.button>
      )}

      {/* Like */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onLike}
        disabled={disabled}
        style={{
          width:        64,
          height:       64,
          borderRadius: '50%',
          border:       `2px solid #10B981`,
          background:   '#F1F5F9',
          display:      'flex',
          alignItems:   'center',
          justifyContent: 'center',
          fontSize:     26,
          cursor:       disabled ? 'not-allowed' : 'pointer',
          opacity:      disabled ? 0.4 : 1,
          boxShadow:    '0 4px 16px rgba(16,185,129,0.3)',
          transition:   'border-color 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={(e) => {
          if (!disabled) {
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#10B981'
            ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 24px rgba(16,185,129,0.5)'
          }
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#10B981'
          ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 16px rgba(16,185,129,0.3)'
        }}
      >
        🐾
      </motion.button>
    </div>
  )
}

// ── EmptyState ────────────────────────────────────────────────────────────────

interface TinderEmptyStateProps {
  onRefresh: () => void
  isLoading: boolean
}

export function TinderEmptyState({ onRefresh, isLoading }: TinderEmptyStateProps) {
  return (
    <div style={{
      flex:           1,
      display:        'flex',
      flexDirection:  'column',
      alignItems:     'center',
      justifyContent: 'center',
      gap:            16,
      padding:        32,
      textAlign:      'center',
    }}>
      <motion.div
        animate={{ rotate: [0, -10, 10, -10, 0] }}
        transition={{ repeat: Infinity, repeatDelay: 3, duration: 0.6 }}
        style={{ fontSize: 56 }}
      >
        🐕
      </motion.div>
      <h3 style={{
        margin:     0,
        fontSize:   20,
        fontWeight: 800,
        color:      '#F1F5F9',
        fontFamily: 'Nunito, sans-serif',
      }}>
        Brak psów w pobliżu
      </h3>
      <p style={{
        margin:     0,
        fontSize:   14,
        color:      '#64748B',
        fontFamily: 'Nunito, sans-serif',
        maxWidth:   240,
        lineHeight: 1.5,
      }}>
        Sprawdź później lub rozszerz zasięg wyszukiwania
      </p>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onRefresh}
        disabled={isLoading}
        style={{
          marginTop:    8,
          padding:      '12px 28px',
          borderRadius: 12,
          border:       'none',
          background:   COLORS.orange,
          color:        'white',
          fontSize:     14,
          fontWeight:   800,
          fontFamily:   'Nunito, sans-serif',
          cursor:       isLoading ? 'wait' : 'pointer',
          opacity:      isLoading ? 0.6 : 1,
          boxShadow:    '0 4px 16px rgba(249,115,22,0.35)',
        }}
      >
        {isLoading ? 'Szukam…' : '🔄 Odśwież'}
      </motion.button>
    </div>
  )
}

// ── DogDetailSheet ─────────────────────────────────────────────────────────────

interface DogDetailSheetProps {
  dog:     DogNearby | null
  onClose: () => void
  onLike:  (dogId: number) => void
}

export function DogDetailSheet({ dog, onClose, onLike }: DogDetailSheetProps) {
  if (!dog) return null

  const photo = dog.photo_url ?? `https://api.dicebear.com/7.x/shapes/svg?seed=${dog.name}`

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position:   'fixed',
        inset:      0,
        zIndex:     5000,
        background: 'rgba(0,0,0,0.7)',
        display:    'flex',
        alignItems: 'flex-end',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width:           '100%',
          maxHeight:       '80vh',
          background:      '#F8FAFC',
          borderRadius:    '24px 24px 0 0',
          border:          '1px solid #334155',
          borderBottom:    'none',
          overflow:        'hidden',
          display:         'flex',
          flexDirection:   'column',
        }}
      >
        {/* Zdjęcie */}
        <div style={{ height: 260, position: 'relative', flexShrink: 0 }}>
          <img src={photo} alt={dog.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div style={{
            position:   'absolute',
            inset:      0,
            background: 'linear-gradient(to top, #F8FAFC 0%, transparent 50%)',
          }} />
          {/* Handle */}
          <div style={{
            position:     'absolute',
            top:          10,
            left:         '50%',
            transform:    'translateX(-50%)',
            width:        40,
            height:       4,
            borderRadius: 2,
            background:   'rgba(255,255,255,0.3)',
          }} />
          <button
            onClick={onClose}
            style={{
              position:     'absolute',
              top:          14,
              right:        14,
              background:   'rgba(0,0,0,0.5)',
              border:       'none',
              borderRadius: '50%',
              width:        32,
              height:       32,
              color:        'white',
              fontSize:     16,
              cursor:       'pointer',
              display:      'flex',
              alignItems:   'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Treść */}
        <div style={{ padding: '16px 20px 24px', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900, color: '#0F172A', fontFamily: 'Nunito, sans-serif' }}>
                {dog.name}
                {dog.age != null && (
                  <span style={{ fontSize: 16, color: '#94A3B8', fontWeight: 600, marginLeft: 8 }}>
                    {dog.age} {dog.age === 1 ? 'rok' : dog.age < 5 ? 'lata' : 'lat'}
                  </span>
                )}
              </h2>
              {dog.breed && (
                <p style={{ margin: '2px 0 0', fontSize: 14, color: '#94A3B8', fontFamily: 'Nunito, sans-serif' }}>
                  {dog.breed}{dog.weight_kg ? ` · ${dog.weight_kg} kg` : ''}
                </p>
              )}
            </div>
            <span style={{
              background:   'rgba(249,115,22,0.15)',
              color:        COLORS.orange,
              fontSize:     13,
              fontWeight:   700,
              fontFamily:   'Nunito, sans-serif',
              borderRadius: 8,
              padding:      '4px 10px',
            }}>
              📍 {dog.distance_m >= 1000
                ? `${(dog.distance_m / 1000).toFixed(1)} km`
                : `${Math.round(dog.distance_m)} m`}
            </span>
          </div>

          {dog.bio && (
            <p style={{
              margin:     '12px 0 16px',
              fontSize:   14,
              color:      '#CBD5E1',
              fontFamily: 'Nunito, sans-serif',
              lineHeight: 1.5,
            }}>
              {dog.bio}
            </p>
          )}

          {/* CTA */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => { onLike(dog.id); onClose() }}
            style={{
              width:        '100%',
              padding:      '14px 0',
              borderRadius: 12,
              border:       'none',
              background:   `linear-gradient(135deg, ${COLORS.orange}, #FBBF24)`,
              color:        'white',
              fontSize:     16,
              fontWeight:   900,
              fontFamily:   'Nunito, sans-serif',
              cursor:       'pointer',
              boxShadow:    '0 6px 20px rgba(249,115,22,0.4)',
            }}
          >
            🐾 Daj Łapę!
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  )
}
