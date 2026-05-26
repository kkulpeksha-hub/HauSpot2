'use client'
/**
 * useDogTinder — hook zarządzający stanem Dog-Tinder
 *
 * Odpowiada za:
 *  1. Pobieranie psów: GET /api/v1/dogs/nearby (odświeżanie gdy stos pusty)
 *  2. Kolejkę kart: pokazuje max STACK_SIZE kart na raz
 *  3. Swipe: POST /api/v1/matches/swipe → gdy is_match: true → modal
 *  4. Programatyczny swipe (przyciski ❌/🐾) przez imperative API kart
 *
 * Architektura:
 *  allDogs[]  → kolejka wszystkich pobranych psów
 *  stack[]    → aktualnie renderowane karty (max 3)
 *  swipeCard() → usuwa pierwszą kartę, wywołuje API, sprawdza match
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { dogApi, matchApi } from '@/lib/api'
import type { DogNearby, DogPublic } from '@/types'
import { MATCH_RADIUS_M } from '@/lib/constants'

// ── Stałe ─────────────────────────────────────────────────────────────────────

/** Liczba kart widocznych naraz w stosie */
const STACK_SIZE = 3

// ── Typy ──────────────────────────────────────────────────────────────────────

export interface MatchInfo {
  matchId:    number
  matchedDog: DogNearby
}

export interface UseDogTinderReturn {
  /** Aktywny stos kart (max STACK_SIZE) */
  stack:         DogNearby[]
  /** Trwa ładowanie pierwszej partii */
  isLoading:     boolean
  /** Błąd pobierania */
  error:         string | null
  /** Ostatni match do wyświetlenia w modalu */
  pendingMatch:  MatchInfo | null
  /** Trwa ładowanie następnych kart */
  isFetching:    boolean
  /** Swipe kartą na wierzchu */
  swipeCard:     (dogId: number, direction: 'like' | 'dislike') => Promise<void>
  /** Czyść pending match (po zamknięciu modala) */
  clearMatch:    () => void
  /** Wymuś odświeżenie */
  refresh:       () => void
  /** Aktywny pies użytkownika (do modalu matcha) */
  myDog:         DogPublic | null
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useDogTinder(position: { lat: number; lng: number } | null): UseDogTinderReturn {
  const [allDogs,      setAllDogs]      = useState<DogNearby[]>([])
  const [stack,        setStack]        = useState<DogNearby[]>([])
  const [isLoading,    setIsLoading]    = useState(true)
  const [isFetching,   setIsFetching]   = useState(false)
  const [error,        setError]        = useState<string | null>(null)
  const [pendingMatch, setPendingMatch] = useState<MatchInfo | null>(null)
  const [myDog,        setMyDog]        = useState<DogPublic | null>(null)

  // Zbiór ID już pokazanych psów (unikamy duplikatów po odświeżeniu)
  const seenIds = useRef<Set<number>>(new Set())

  // ── Pobierz psy z API ────────────────────────────────────────────────────────

  const fetchDogs = useCallback(async (lat: number, lng: number) => {
    setIsFetching(true)
    setError(null)

    try {
      const dogs = await dogApi.nearby(lat, lng, MATCH_RADIUS_M)
      const fresh = dogs.filter((d) => !seenIds.current.has(d.id))

      setAllDogs((prev) => [...prev, ...fresh])
      fresh.forEach((d) => seenIds.current.add(d.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Błąd pobierania psów')
    } finally {
      setIsFetching(false)
      setIsLoading(false)
    }
  }, [])

  // ── Pobierz profil własnego psa (do modalu) ──────────────────────────────────

  const fetchMyDog = useCallback(async () => {
    try {
      const dogs = await dogApi.myDogs()
      if (dogs.length > 0) setMyDog(dogs[0])
    } catch {
      // brak psa = tinder niedostępny (obsłużone w UI)
    }
  }, [])

  // ── Inicjalizacja ────────────────────────────────────────────────────────────

  useEffect(() => {
    fetchMyDog()
  }, [fetchMyDog])

  useEffect(() => {
    if (position) {
      fetchDogs(position.lat, position.lng)
    } else {
      // Demo: użyj centrum Warszawy gdy brak GPS
      fetchDogs(52.215, 21.002)
    }
  }, [position, fetchDogs])

  // ── Synchronizuj stos z kolejką ──────────────────────────────────────────────

  useEffect(() => {
    setStack((prev) => {
      // IDs kart już w stosie
      const inStackIds = new Set(prev.map((d) => d.id))
      // Ile brakuje do STACK_SIZE
      const needed = STACK_SIZE - prev.length
      if (needed <= 0) return prev

      const toAdd = allDogs
        .filter((d) => !inStackIds.has(d.id))
        .slice(0, needed)

      return needed > 0 ? [...prev, ...toAdd] : prev
    })
  }, [allDogs])

  // Gdy stos prawie pusty — pobierz więcej
  useEffect(() => {
    if (stack.length <= 1 && !isFetching && position) {
      fetchDogs(position.lat, position.lng)
    }
  }, [stack.length, isFetching, position, fetchDogs])

  // ── Akcja swipe ──────────────────────────────────────────────────────────────

  const swipeCard = useCallback(async (dogId: number, direction: 'like' | 'dislike') => {
    // Natychmiastowo usuń kartę ze stosu (animacja już odpalona przez DogCard)
    setStack((prev) => prev.filter((d) => d.id !== dogId))

    if (direction === 'like' && myDog) {
      try {
        const result = await matchApi.swipe(myDog.id, dogId, 'like')
        if (result.is_match && result.match_id != null) {
          const matchedDog = allDogs.find((d) => d.id === dogId)
          if (matchedDog) {
            setPendingMatch({ matchId: result.match_id, matchedDog })
          }
        }
      } catch (err) {
        console.warn('[DogTinder] swipe failed:', err)
      }
    } else if (direction === 'dislike' && myDog) {
      // Cicho rejestrujemy dislike (opcjonalnie)
      matchApi.swipe(myDog.id, dogId, 'dislike').catch(() => {})
    }
  }, [myDog, allDogs])

  const clearMatch = useCallback(() => setPendingMatch(null), [])

  const refresh = useCallback(() => {
    seenIds.current.clear()
    setAllDogs([])
    setStack([])
    setIsLoading(true)
    if (position) {
      fetchDogs(position.lat, position.lng)
    } else {
      fetchDogs(52.215, 21.002)
    }
  }, [position, fetchDogs])

  return {
    stack,
    isLoading,
    error,
    pendingMatch,
    isFetching,
    swipeCard,
    clearMatch,
    refresh,
    myDog,
  }
}
