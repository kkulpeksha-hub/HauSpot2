'use client'
/**
 * DangerMarker — marker + koło strefy zagrożenia
 *
 * Wiernie odwzorowuje styl z symulatora:
 *   poison →  red circle (#EF4444), skull icon, radius 500m
 *   others → amber circle (#F59E0B), appropriate icon, radius 500m
 *
 * Parametry Leaflet Circle (identyczne z symulatorem):
 *   fillOpacity: 0.15
 *   dashArray: '5, 5'
 *   weight: 1.5
 */
import { useEffect, useRef, useState } from 'react'
import { Circle, Marker, Popup } from 'react-leaflet'
import type { DivIcon } from 'leaflet'
import type { DangerReport } from '@/types'
import { DANGER_META } from '@/lib/constants'

interface DangerMarkerProps {
  danger:       DangerReport
  isAlertActive: boolean   // true → pies jest w strefie tej trucizny
  onConfirm?:   (id: number) => void
}

// Ikony emoji dla każdego typu zagrożenia (fallback gdy FA niedostępne)
const ICONS: Record<string, string> = {
  poison:      '☠',
  glass:       '⬟',
  wild_animals:'⚠',
  ticks:       '⬡',
}

export function DangerMarker({ danger, isAlertActive, onConfirm }: DangerMarkerProps) {
  const [icon, setIcon] = useState<DivIcon | null>(null)
  const meta = DANGER_META[danger.danger_type] ?? DANGER_META.glass

  // Ładujemy Leaflet po stronie klienta
  useEffect(() => {
    import('leaflet').then((L) => {
      const emoji   = ICONS[danger.danger_type] ?? '⚠'
      const bgClass = `hauspot-danger-${danger.danger_type}`
      const alertClass = isAlertActive ? 'hauspot-geofence-active' : ''

      const divIcon = L.divIcon({
        className: '',
        html: `
          <div class="${alertClass}" role="img" aria-label="Zagrożenie: ${meta.label}">
            <div class="hauspot-danger-inner ${bgClass}" title="${meta.label}">
              ${emoji}
            </div>
          </div>
        `,
        iconSize:   [24, 24],
        iconAnchor: [12, 12],
        popupAnchor:[0, -14],
      })
      setIcon(divIcon)
    })
  }, [danger.danger_type, isAlertActive, meta.label])

  if (!icon) return null

  const position: [number, number] = [danger.latitude, danger.longitude]

  return (
    <>
      {/* Koło geofencingu 500m — identyczne z symulatorem */}
      <Circle
        center={position}
        radius={danger.alert_radius_m}
        pathOptions={{
          color:       meta.color,
          fillColor:   meta.fillColor,
          fillOpacity: 0.15,
          weight:      1.5,
          dashArray:   '5, 5',
          // Pulsuje gdy aktywny alert
          opacity:     isAlertActive ? 1 : 0.7,
        }}
      />

      {/* Marker punktowy z popupem */}
      <Marker position={position} icon={icon}>
        <Popup>
          <div style={{ fontFamily: 'Nunito, sans-serif', minWidth: 180 }}>
            {/* Nagłówek */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <span style={{
                background: meta.color,
                borderRadius: '50%',
                width: 20, height: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, flexShrink: 0,
              }}>
                {ICONS[danger.danger_type]}
              </span>
              <strong style={{ color: '#F1F5F9', fontSize: 12 }}>{meta.label}</strong>
            </div>

            {/* Opis */}
            {danger.description && (
              <p style={{ color: '#CBD5E1', fontSize: 11, margin: '0 0 6px', lineHeight: 1.4 }}>
                {danger.description}
              </p>
            )}

            {/* Metadane */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {danger.distance_m != null && (
                <span style={{ color: '#94A3B8', fontSize: 10 }}>
                  📍 Odległość: {Math.round(danger.distance_m)}m
                </span>
              )}
              <span style={{ color: '#94A3B8', fontSize: 10 }}>
                ✅ Potwierdzeń: {danger.confirmed_count}
              </span>
              <span style={{ color: '#64748B', fontSize: 10 }}>
                ⏱ Wygasa: {new Date(danger.expires_at).toLocaleString('pl-PL', {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                })}
              </span>
            </div>

            {/* Akcje */}
            {onConfirm && (
              <button
                onClick={() => onConfirm(danger.id)}
                style={{
                  marginTop: 8,
                  background: 'transparent',
                  border: `1px solid ${meta.color}`,
                  borderRadius: 6,
                  color: meta.textClass.includes('red') ? '#FCA5A5' : '#FDE68A',
                  fontSize: 10,
                  padding: '3px 8px',
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                👍 Potwierdź zagrożenie
              </button>
            )}
          </div>
        </Popup>
      </Marker>
    </>
  )
}
