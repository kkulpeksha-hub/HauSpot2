'use client'
/**
 * DogMarker — marker psa na mapie Leaflet
 *
 * Wiernie odwzorowuje styl z symulatora:
 *   <div class='bg-blue-500 text-white rounded-full w-8 h-8 border-2 border-white shadow-lg animate-bounce'>
 *     <i class='fa-solid fa-dog'></i>
 *   </div>
 *
 * W react-leaflet DivIcon używamy inline styles (Tailwind JIT nie przetwarza
 * dynamicznie wstrzykiwanego HTML).
 * Animacja bounce zdefiniowana w styles/map.css (.hauspot-dog-inner).
 */
import { useEffect, useRef } from 'react'
import { Marker, Popup, useMap } from 'react-leaflet'
import type { LatLngExpression, DivIcon, Marker as LeafletMarker } from 'leaflet'
import type { Coordinates } from '@/types'

interface DogMarkerProps {
  position:   Coordinates
  dogName:    string
  draggable?: boolean
  onDragEnd?: (coords: Coordinates) => void
  /** Jeśli true — mapa wycentruje się na markerze przy zmianie pozycji */
  followOnMove?: boolean
}

export function DogMarker({
  position,
  dogName,
  draggable  = false,
  onDragEnd,
  followOnMove = false,
}: DogMarkerProps) {
  const markerRef = useRef<LeafletMarker | null>(null)
  const map       = useMap()

  // Tworzymy ikonę leniwie (tylko po stronie klienta — L wymaga window)
  const icon = useRef<DivIcon | null>(null)

  useEffect(() => {
    // Dynamiczny import L — Leaflet nie działa na serwerze
    import('leaflet').then((L) => {
      icon.current = L.divIcon({
        className: '',   // musimy wyczyścić domyślne klasy Leaflet
        html: `
          <div class="hauspot-dog-inner" title="${dogName}" role="img" aria-label="Pozycja psa ${dogName}">
            🐕
          </div>
        `,
        iconSize:   [32, 32],
        iconAnchor: [16, 16],
        popupAnchor:[0, -18],
      })
      // Wymuś re-render markera po załadowaniu ikony
      markerRef.current?.setIcon(icon.current)
    })
  }, [dogName])

  // ── Centrowanie mapy przy aktualizacji GPS ───────────────────────────────

  useEffect(() => {
    if (followOnMove) {
      map.panTo([position.lat, position.lng], { animate: true, duration: 0.8 })
    }
  }, [position.lat, position.lng, followOnMove, map])

  // ── Obsługa drag ─────────────────────────────────────────────────────────

  const handleDragEnd = () => {
    const latlng = markerRef.current?.getLatLng()
    if (latlng && onDragEnd) {
      onDragEnd({ lat: latlng.lat, lng: latlng.lng })
    }
  }

  if (!icon.current) {
    // Placeholder — ikona jeszcze się ładuje
    import('leaflet').then(() => {}) // trigger lazy load
    return null
  }

  const latlng: LatLngExpression = [position.lat, position.lng]

  return (
    <Marker
      ref={markerRef}
      position={latlng}
      icon={icon.current}
      draggable={draggable}
      eventHandlers={{ dragend: handleDragEnd }}
    >
      <Popup>
        <div style={{ fontFamily: 'Nunito, sans-serif' }}>
          <p style={{ margin: 0, fontWeight: 700, color: '#F97316', fontSize: 13 }}>
            🐾 {dogName}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: '#94A3B8' }}>
            {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
          </p>
          {position.accuracy && (
            <p style={{ margin: '2px 0 0', fontSize: 10, color: '#64748B' }}>
              Dokładność: ±{Math.round(position.accuracy)}m
            </p>
          )}
        </div>
      </Popup>
    </Marker>
  )
}
