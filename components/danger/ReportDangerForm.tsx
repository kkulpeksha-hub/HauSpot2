'use client'
/**
 * ReportDangerForm — formularz zgłoszenia zagrożenia
 *
 * Wiernie odwzorowuje 4 przyciski z symulatora:
 *   Rozrzucona Trucizna | Rozbite Szkło | Agresywne Dziki | Plaga Kleszczy
 *
 * Współrzędne pobierane z:
 *   1. Bieżąca pozycja GPS (prop gpsPosition)
 *   2. Kliknięcie na mapę (prop clickedPosition)
 *
 * Wysyłka: POST /api/v1/dangers/report
 */
import { useState, useCallback } from 'react'
import type { DangerType, Coordinates, DangerReport } from '@/types'
import { DANGER_META } from '@/lib/constants'
import { dangerApi } from '@/lib/api'

interface ReportDangerFormProps {
  gpsPosition?:     Coordinates
  clickedPosition?: Coordinates   // z kliknięcia w mapę
  onSuccess?:       (report: DangerReport) => void
  onClose?:         () => void
}

const DANGER_TYPES: DangerType[] = ['poison', 'glass', 'wild_animals', 'ticks']

export function ReportDangerForm({
  gpsPosition,
  clickedPosition,
  onSuccess,
  onClose,
}: ReportDangerFormProps) {
  const [selectedType, setSelectedType] = useState<DangerType | null>(null)
  const [description,  setDescription]  = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error,        setError]        = useState<string | null>(null)

  const position = clickedPosition ?? gpsPosition

  const handleSubmit = useCallback(async () => {
    if (!selectedType || !position) return

    setIsSubmitting(true)
    setError(null)

    try {
      const report = await dangerApi.report({
        danger_type:   selectedType,
        latitude:      position.lat,
        longitude:     position.lng,
        description:   (description ?? '').trim(),
        alert_radius_m: 500,
      })
      onSuccess?.(report)
      onClose?.()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Błąd podczas zgłaszania')
    } finally {
      setIsSubmitting(false)
    }
  }, [selectedType, position, description, onSuccess, onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Zgłoś zagrożenie"
      style={{
        background: '#0F172A',
        border: '1px solid #E2E8F0',
        borderRadius: 16,
        padding: 20,
        fontFamily: 'Nunito, sans-serif',
        width: '100%',
        maxWidth: 340,
      }}
    >
      {/* Nagłówek */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#0F172A' }}>
          ⚠️ Zgłoś zagrożenie
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Zamknij"
            style={{
              background: 'transparent', border: 'none',
              color: '#94A3B8', cursor: 'pointer', fontSize: 18,
            }}
          >×</button>
        )}
      </div>

      {/* Lokalizacja */}
      {position && (
        <div
          style={{
            background: '#FFFFFF', borderRadius: 8, padding: '6px 10px',
            fontSize: 10, color: '#10B981', fontFamily: 'monospace',
            marginBottom: 14,
          }}
        >
          📍 {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
          {clickedPosition && (
            <span style={{ color: '#F97316', marginLeft: 6 }}>← kliknięcie na mapę</span>
          )}
        </div>
      )}

      {/* Przyciski typów zagrożeń — identyczne z symulatorem */}
      <p style={{ fontSize: 11, color: '#94A3B8', margin: '0 0 8px', fontWeight: 600 }}>
        Typ zagrożenia:
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
        {DANGER_TYPES.map((type) => {
          const meta    = DANGER_META[type]
          const isActive = selectedType === type
          return (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              style={{
                background:   isActive ? `${meta.color}30` : 'transparent',
                border:       `1px solid ${isActive ? meta.color : meta.borderColor}`,
                borderRadius: 8,
                padding:      '8px 6px',
                color:        isActive ? '#0F172A' : '#94A3B8',
                fontSize:     11,
                fontWeight:   700,
                cursor:       'pointer',
                display:      'flex',
                alignItems:   'center',
                justifyContent: 'center',
                gap:          4,
                fontFamily:   'Nunito, sans-serif',
                transition:   'all 0.15s',
              }}
            >
              {meta.icon} {meta.label.split(' ').slice(0, 2).join(' ')}
            </button>
          )
        })}
      </div>

      {/* Opis (opcjonalny) */}
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Opis zagrożenia (opcjonalnie)…"
        maxLength={1000}
        rows={3}
        style={{
          width: '100%',
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 8,
          padding: '8px 10px',
          color: '#E2E8F0',
          fontSize: 12,
          fontFamily: 'Nunito, sans-serif',
          resize: 'vertical',
          outline: 'none',
          boxSizing: 'border-box',
          marginBottom: 14,
        }}
      />

      {/* Błąd */}
      {error && (
        <p style={{ color: '#EF4444', fontSize: 11, margin: '0 0 10px' }}>⚠ {error}</p>
      )}

      {/* Przycisk submit */}
      <button
        onClick={handleSubmit}
        disabled={!selectedType || !position || isSubmitting}
        style={{
          width: '100%',
          background: selectedType && position ? '#F97316' : '#374151',
          border: 'none',
          borderRadius: 10,
          padding: '10px 0',
          color: 'white',
          fontSize: 13,
          fontWeight: 700,
          cursor: selectedType && position ? 'pointer' : 'not-allowed',
          fontFamily: 'Nunito, sans-serif',
          transition: 'background 0.15s',
        }}
      >
        {isSubmitting ? '⏳ Zgłaszanie…' : '📤 Zgłoś zagrożenie'}
      </button>
    </div>
  )
}
