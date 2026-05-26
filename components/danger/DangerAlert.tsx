'use client'
/**
 * DangerAlert — baner alertu geofencingu
 *
 * Wiernie odwzorowuje #push-banner z symulatora:
 *   • Wysuwa się z góry ekranu (transition -translate-y-full → translate-y-0)
 *   • Czerwona ramka (border-red-500), tło slate-900
 *   • Ikona czaszki, tekst "HAUSPOT ALERT (GEOFENCE)"
 *   • Typ zagrożenia i odległość w metrach
 *
 * Używany w app/(app)/map/page.tsx:
 *   <DangerAlert dangers={nearbyDangers} onDismiss={() => setDismissed(true)} />
 */
import React, { useEffect, useState, useCallback } from 'react'
import type { DangerReport } from '@/types'
import { DANGER_META } from '@/lib/constants'

interface DangerAlertProps {
  dangers:      DangerReport[]   // lista zagrożeń z API (posortowane distance_m ASC)
  visible:      boolean
  onDismiss?:   () => void
  /** Pozycja: 'top' (nad mapą) | 'overlay' (nad mapą z pozycją absolute) */
  position?:    'top' | 'overlay'
}

export function DangerAlert({
  dangers,
  visible,
  onDismiss,
  position = 'overlay',
}: DangerAlertProps) {

  const [show, setShow] = useState(false)

  // Animacja z opóźnieniem 50ms (daje czas na mount)
  useEffect(() => {
    if (visible && dangers.length > 0) {
      const timer = setTimeout(() => setShow(true), 50)
      return () => clearTimeout(timer)
    } else {
      setShow(false)
    }
  }, [visible, dangers.length])

  const handleDismiss = useCallback(() => {
    setShow(false)
    setTimeout(() => onDismiss?.(), 300)
  }, [onDismiss])

  // Najbliższe zagrożenie (API sortuje po distance_m ASC)
  const closest = dangers[0]
  if (!closest) return null

  const meta = DANGER_META[closest.danger_type] ?? DANGER_META.glass

  // Styl pozycjonowania
  const posStyle: React.CSSProperties = position === 'overlay'
    ? {
        position: 'absolute',
        top: 12,
        left: 12,
        right: 12,
        zIndex: 1000,
      }
    : {
        position: 'relative',
        width: '100%',
      }

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      style={{
        ...posStyle,
        transform: show ? 'translateY(0)' : 'translateY(-120%)',
        transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        pointerEvents: show ? 'auto' : 'none',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          border: '2px solid #EF4444',
          borderRadius: 12,
          padding: '10px 12px',
          boxShadow: '0 8px 32px rgba(239, 68, 68, 0.3), 0 2px 8px rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>

          {/* Ikona — czerwona czaszka jak w symulatorze */}
          <div
            style={{
              background: '#DC2626',
              borderRadius: 8,
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            ☠️
          </div>

          {/* Treść */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h5
              style={{
                margin: 0,
                fontSize: 10,
                fontWeight: 900,
                color: '#0F172A',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                fontFamily: 'Nunito, sans-serif',
              }}
            >
              HAUSPOT ALERT (GEOFENCE)
            </h5>

            <p
              style={{
                margin: '3px 0 0',
                fontSize: 11,
                color: '#334155',
                fontFamily: 'Nunito, sans-serif',
                lineHeight: 1.3,
              }}
            >
              {meta.icon} {meta.label}
              {closest.distance_m != null && (
                <span style={{ color: '#F97316', fontWeight: 700 }}>
                  {' '}— {Math.round(closest.distance_m)}m
                </span>
              )}
            </p>

            {closest.description && (
              <p
                style={{
                  margin: '3px 0 0',
                  fontSize: 10,
                  color: '#64748B',
                  fontFamily: 'Nunito, sans-serif',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {closest.description}
              </p>
            )}
          </div>

          {/* Przycisk zamknięcia */}
          {onDismiss && (
            <button
              onClick={handleDismiss}
              aria-label="Zamknij alert"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#64748B',
                cursor: 'pointer',
                fontSize: 16,
                padding: '0 4px',
                lineHeight: 1,
                flexShrink: 0,
              }}
            >
              ×
            </button>
          )}
        </div>

        {/* Pasek postępu dla wielu zagrożeń */}
        {dangers.length > 1 && (
          <div
            style={{
              marginTop: 8,
              paddingTop: 6,
              borderTop: '1px solid #1E293B',
              display: 'flex',
              gap: 4,
              flexWrap: 'wrap',
            }}
          >
            {dangers.slice(1).map((d) => {
              const m = DANGER_META[d.danger_type]
              return (
                <span
                  key={d.id}
                  style={{
                    fontSize: 9,
                    padding: '1px 6px',
                    borderRadius: 4,
                    background: '#F1F5F9',
                    color: '#64748B',
                    border: `1px solid ${m?.color ?? '#475569'}`,
                  }}
                >
                  {m?.icon} {d.distance_m != null ? `${Math.round(d.distance_m)}m` : m?.label}
                </span>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
