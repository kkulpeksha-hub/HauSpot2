'use client'
/**
 * HauSpotMap — główny komponent mapy (inner)
 *
 * ⚠️ Ten plik NIE może być importowany bezpośrednio — używaj MapLoader.tsx
 *    który robi dynamic import z { ssr: false }.
 *    Leaflet używa `window` i nie działa podczas SSR Next.js.
 *
 * Wizualnie identyczny z symulatorrem:
 *  • CartoDB dark tiles
 *  • Draggable DivIcon psa z bounce animation
 *  • Czerwone/żółte koła zagrożeń 500m z daszami (dashArray)
 *  • Dark-theme popup z opisem zagrożenia
 *  • Kliknięcie na mapę → callback dla formularza zgłaszania
 */
import 'leaflet/dist/leaflet.css'
import '@/styles/map.css'

import { useEffect, useState, useCallback } from 'react'
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet'

import { DogMarker }    from './DogMarker'
import { DangerMarker } from './DangerMarker'

import type { DangerReport, Coordinates, DogPublic } from '@/types'
import {
  CARTO_DARK_TILE, CARTO_ATTRIBUTION,
  MAP_DEFAULT_CENTER, MAP_DEFAULT_ZOOM,
} from '@/lib/constants'
import { dangerApi } from '@/lib/api'

// ── Subkomponent: nasłuchuje kliknięć na mapę ─────────────────────────────────

interface MapClickListenerProps {
  onMapClick?: (coords: Coordinates) => void
}

function MapClickListener({ onMapClick }: MapClickListenerProps) {
  useMapEvents({
    click: (e) => {
      onMapClick?.({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface HauSpotMapProps {
  /** Bieżąca pozycja GPS psa */
  dogPosition:      Coordinates | null
  /** Profil aktywnego psa */
  activeDog:        DogPublic | null
  /** Lista zagrożeń z API (geofencing) */
  dangers:          DangerReport[]
  /** ID zagrożeń, w których strefie jest pies */
  activeDangerIds:  Set<number>
  /** Callback gdy użytkownik kliknie na mapę (zgłoszenie zagrożenia) */
  onMapClick?:      (coords: Coordinates) => void
  /** Callback drag markera psa (symulacja GPS dla testów) */
  onDogDragEnd?:    (coords: Coordinates) => void
  /** Umożliwia dragging markera — domyślnie false (prawdziwy GPS) */
  draggable?:       boolean
  /** Śledź psa — mapa podąża za GPS */
  followDog?:       boolean
}

export default function HauSpotMap({
  dogPosition,
  activeDog,
  dangers,
  activeDangerIds,
  onMapClick,
  onDogDragEnd,
  draggable   = false,
  followDog   = true,
}: HauSpotMapProps) {

  const handleConfirm = useCallback(async (id: number) => {
    try {
      await dangerApi.confirm(id)
    } catch (e) {
      console.warn('Confirm failed', e)
    }
  }, [])

  return (
    <MapContainer
      center={dogPosition ? [dogPosition.lat, dogPosition.lng] : MAP_DEFAULT_CENTER}
      zoom={MAP_DEFAULT_ZOOM}
      style={{ height: '100%', width: '100%', borderRadius: '0.75rem' }}
      zoomControl={true}
      attributionControl={true}
    >
      {/* ── Kafelki CartoDB Dark (identyczne z symulatorem) ── */}
      <TileLayer
        url={CARTO_DARK_TILE}
        attribution={CARTO_ATTRIBUTION}
        maxZoom={19}
      />

      {/* ── Nasłuch kliknięć (zgłaszanie zagrożeń) ── */}
      <MapClickListener onMapClick={onMapClick} />

      {/* ── Marker psa z bounce animation ── */}
      {dogPosition && activeDog && (
        <DogMarker
          position={dogPosition}
          dogName={activeDog.name}
          draggable={draggable}
          onDragEnd={onDogDragEnd}
          followOnMove={followDog}
        />
      )}

      {/* ── Markery zagrożeń + koła geofencingu ── */}
      {dangers.map((danger) => (
        <DangerMarker
          key={danger.id}
          danger={danger}
          isAlertActive={activeDangerIds.has(danger.id)}
          onConfirm={handleConfirm}
        />
      ))}
    </MapContainer>
  )
}
