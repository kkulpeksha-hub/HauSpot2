import type { DangerType } from '@/types'

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ''
export const WS_BASE_URL  = process.env.NEXT_PUBLIC_WS_URL  ?? ''

export const GEOFENCE_RADIUS_M           = 500
export const LOCATION_UPDATE_INTERVAL_MS = 10_000
export const MATCH_RADIUS_M              = 5_000

// Light CartoDB tiles
export const CARTO_DARK_TILE   = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
export const CARTO_ATTRIBUTION = '&copy; <a href="https://carto.com">CartoDB</a>'
export const MAP_DEFAULT_CENTER: [number, number] = [52.215, 21.002]
export const MAP_DEFAULT_ZOOM = 15

export const COLORS = {
  orange: '#F97316', red: '#EF4444', amber: '#F59E0B',
  blue: '#3B82F6', green: '#10B981',
  dark: '#0F172A', slate: '#334155',
  bgDark: '#F8FAFC',   // light bg
} as const

export interface DangerMeta {
  label: string; icon: string; color: string
  fillColor: string; borderColor: string
}

export const DANGER_META: Record<DangerType, DangerMeta> = {
  poison:       { label: 'Rozrzucona Trucizna', icon: '☠️',  color: '#EF4444', fillColor: '#EF4444', borderColor: '#B91C1C' },
  glass:        { label: 'Rozbite Szkło',       icon: '🔴',  color: '#F59E0B', fillColor: '#F59E0B', borderColor: '#92400E' },
  wild_animals: { label: 'Agresywne Dziki',     icon: '🐗',  color: '#F97316', fillColor: '#F97316', borderColor: '#9A3412' },
  ticks:        { label: 'Plaga Kleszczy',       icon: '🦟',  color: '#14B8A6', fillColor: '#14B8A6', borderColor: '#0F766E' },
}

export const DOG_ICON_SIZE: [number, number]    = [32, 32]
export const DANGER_ICON_SIZE: [number, number] = [24, 24]
