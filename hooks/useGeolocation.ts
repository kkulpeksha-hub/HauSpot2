'use client'
/**
 * useGeolocation — hook GPS + integracja z backendem
 *
 * Odpowiada za:
 *  1. navigator.geolocation.watchPosition()  → bieżąca pozycja GPS
 *  2. Co 10s → POST /api/v1/location/update  → zwraca dangers_nearby
 *  3. Eksponuje stan GPS i listę pobliskich zagrożeń
 *
 * Architektura:
 *  watchPosition() → latestCoords ref (bez rerenderów)
 *      ↓ co 10s setInterval
 *  locationApi.update() → LocationUpdateResponse
 *      ↓ jeśli geofence_triggered
 *  setNearbyDangers() → rerenders komponentów nasłuchujących
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { locationApi } from '@/lib/api'
import { LOCATION_UPDATE_INTERVAL_MS } from '@/lib/constants'
import type { Coordinates, DangerReport, GeolocationStatus } from '@/types'

export interface GeolocationState {
  position:          Coordinates | null
  status:            GeolocationStatus
  error:             string | null
  nearbyDangers:     DangerReport[]
  geofenceTrigger:   boolean
  closestDangerM:    number | null
  isUpdatingBackend: boolean
}

interface UseGeolocationOptions {
  /** ID psa z aktywnego profilu — wymagany przez POST /location/update */
  dogId: number | null
  /** Wywołuje się gdy API zwróci geofence_triggered=true */
  onGeofenceAlert?: (dangers: DangerReport[]) => void
}

export function useGeolocation({ dogId, onGeofenceAlert }: UseGeolocationOptions): GeolocationState {
  const [position,       setPosition]       = useState<Coordinates | null>(null)
  const [status,         setStatus]         = useState<GeolocationStatus>('idle')
  const [error,          setError]          = useState<string | null>(null)
  const [nearbyDangers,  setNearbyDangers]  = useState<DangerReport[]>([])
  const [geofenceTrigger,setGeofenceTrigger]= useState(false)
  const [closestDangerM, setClosestDangerM] = useState<number | null>(null)
  const [isUpdating,     setIsUpdating]     = useState(false)

  // Ref przechowujący najnowsze współrzędne bez powodowania rerenderów
  const latestCoords = useRef<Coordinates | null>(null)
  const intervalRef  = useRef<ReturnType<typeof setInterval> | null>(null)
  const watchIdRef   = useRef<number | null>(null)

  // ── Wysyłka pozycji do backendu ───────────────────────────────────────────

  const sendLocationUpdate = useCallback(async () => {
    const coords = latestCoords.current
    if (!coords || !dogId) return

    setIsUpdating(true)
    try {
      const response = await locationApi.update(
        dogId,
        coords.lat,
        coords.lng,
        coords.accuracy,
      )

      setNearbyDangers(response.dangers_nearby)
      setGeofenceTrigger(response.geofence_triggered)
      setClosestDangerM(response.closest_danger_m)

      if (response.geofence_triggered && onGeofenceAlert) {
        onGeofenceAlert(response.dangers_nearby)
      }
    } catch (err) {
      // Ciche logowanie — nie przerywamy GPS tracking przy błędzie sieci
      console.warn('[useGeolocation] Backend update failed:', err)
    } finally {
      setIsUpdating(false)
    }
  }, [dogId, onGeofenceAlert])

  // ── watchPosition ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('error')
      setError('Geolokalizacja nie jest obsługiwana przez tę przeglądarkę')
      return
    }

    setStatus('acquiring')

    const onSuccess = (pos: GeolocationPosition) => {
      const coords: Coordinates = {
        lat:      pos.coords.latitude,
        lng:      pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      }
      latestCoords.current = coords
      setPosition(coords)
      setStatus('active')
      setError(null)
    }

    const onError = (err: GeolocationPositionError) => {
      const messages: Record<number, string> = {
        1: 'Odmówiono dostępu do lokalizacji. Zezwól w ustawieniach przeglądarki.',
        2: 'Pozycja niedostępna. Sprawdź sygnał GPS.',
        3: 'Przekroczono czas oczekiwania na sygnał GPS.',
      }
      setStatus(err.code === 1 ? 'denied' : 'error')
      setError(messages[err.code] ?? 'Nieznany błąd lokalizacji')
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      onSuccess,
      onError,
      {
        enableHighAccuracy: true,
        maximumAge:         5_000,    // cache do 5s
        timeout:            15_000,
      },
    )

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
      }
    }
  }, [])

  // ── Interwał 10s → backend ────────────────────────────────────────────────

  useEffect(() => {
    if (!dogId) return

    // Wysyłka natychmiastowa po montaży (gdy mamy już pozycję)
    if (latestCoords.current) {
      void sendLocationUpdate()
    }

    intervalRef.current = setInterval(sendLocationUpdate, LOCATION_UPDATE_INTERVAL_MS)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [dogId, sendLocationUpdate])

  return {
    position,
    status,
    error,
    nearbyDangers,
    geofenceTrigger,
    closestDangerM,
    isUpdatingBackend: isUpdating,
  }
}
