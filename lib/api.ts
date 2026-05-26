/**
 * HauSpot — warstwa API
 * Używa prawdziwego backendu gdy NEXT_PUBLIC_API_URL jest ustawione,
 * w przeciwnym razie korzysta z lokalnych Next.js API routes (mock demo).
 */
import type {
  TokenResponse, LocationUpdateResponse, DangerReport,
  DogPublic, DogNearby, SwipeAction, MatchListItem, MessagePublic,
} from '@/types'

// ── Token store ───────────────────────────────────────────────────────────────

const tokenStore = {
  get: ()         => typeof window !== 'undefined' ? localStorage.getItem('hauspot_token') : null,
  set: (t: string) => typeof window !== 'undefined' && localStorage.setItem('hauspot_token', t),
  clear: ()        => typeof window !== 'undefined' && localStorage.removeItem('hauspot_token'),
}

export { tokenStore }

// ── Base request ──────────────────────────────────────────────────────────────

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = tokenStore.get()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init?.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(path, { ...init, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err?.detail ?? `HTTP ${res.status}`)
  }
  return res.json()
}

// ── Auth API ──────────────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    request<TokenResponse>('/api/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string, display_name: string) =>
    request<TokenResponse>('/api/auth/register', {
      method: 'POST', body: JSON.stringify({ email, password, display_name }),
    }),
}

// ── Location API ──────────────────────────────────────────────────────────────

export const locationApi = {
  update: (dog_id: number, lat: number, lng: number) =>
    request<LocationUpdateResponse>('/api/location/update', {
      method: 'POST', body: JSON.stringify({ dog_id, lat, lng }),
    }),
}

// ── Danger API ────────────────────────────────────────────────────────────────

export const dangerApi = {
  nearby: (lat: number, lng: number, radius = 500) =>
    request<{ dangers: DangerReport[] }>(`/api/dangers/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),

  report: (data: { danger_type: string; description: string; latitude: number; longitude: number }) =>
    request<DangerReport>('/api/dangers/report', {
      method: 'POST', body: JSON.stringify(data),
    }),

  confirm: (id: number) =>
    request<DangerReport>(`/api/dangers/${id}/confirm`, { method: 'POST' }),
}

// ── Dog API ───────────────────────────────────────────────────────────────────

export const dogApi = {
  nearby: (lat: number, lng: number, radius_m = 5000) =>
    request<DogNearby[]>(`/api/dogs/nearby?lat=${lat}&lng=${lng}&radius_m=${radius_m}`),

  myDogs: () =>
    request<DogPublic[]>('/api/dogs/me'),

  create: (data: { name: string; breed?: string; age?: number; weight_kg?: number; bio?: string }) =>
    request<DogPublic>('/api/dogs', { method: 'POST', body: JSON.stringify(data) }),

  update: (dogId: number, data: Partial<DogPublic>) =>
    request<DogPublic>(`/api/dogs/${dogId}`, { method: 'PATCH', body: JSON.stringify(data) }),
}

// ── Match API ─────────────────────────────────────────────────────────────────

export const matchApi = {
  swipe: (dogFromId: number, dogToId: number, action: SwipeAction) =>
    request<{ is_match: boolean; match_id: number | null }>('/api/matches/swipe', {
      method: 'POST', body: JSON.stringify({ dog_from_id: dogFromId, dog_to_id: dogToId, action }),
    }),

  list: () =>
    request<MatchListItem[]>('/api/matches'),

  messages: (matchId: number, skip = 0, limit = 50) =>
    request<MessagePublic[]>(`/api/matches/${matchId}/messages?skip=${skip}&limit=${limit}`),

  sendMessage: (matchId: number, content: string, senderDogId: number) =>
    request<MessagePublic>(`/api/matches/${matchId}/messages`, {
      method: 'POST', body: JSON.stringify({ content, sender_dog_id: senderDogId }),
    }),
}
