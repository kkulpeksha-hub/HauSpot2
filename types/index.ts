export type DangerType = 'poison' | 'glass' | 'wild_animals' | 'ticks'
export type SwipeAction = 'like' | 'dislike'
export type MatchStatus = 'matched' | 'blocked'
export type GeolocationStatus = 'idle' | 'acquiring' | 'active' | 'denied' | 'error'
export type WSMessageType =
  | 'chat_message' | 'typing_start' | 'typing_stop'
  | 'read_receipt' | 'connected' | 'error'

export interface Coordinates { lat: number; lng: number; accuracy?: number }

export interface UserPublic {
  id: number; email: string; display_name: string | null
  avatar_url: string | null; is_verified: boolean
}

export interface TokenResponse {
  access_token: string; token_type: 'bearer'
  expires_in: number; user: UserPublic
}

export interface DogPublic {
  id: number; user_id: number; name: string
  breed: string | null; age: number | null; weight_kg: number | null
  energy_level: number; energy_label: string | null
  photo_url: string | null; bio: string | null; is_visible: boolean
}

export interface DogNearby extends DogPublic {
  latitude: number; longitude: number; distance_m: number
}

export interface DangerReport {
  id: number; danger_type: DangerType
  description: string | null; latitude: number; longitude: number
  alert_radius_m: number; confirmed_count: number
  expires_at: string; created_at: string
  distance_m?: number | null; label?: string; icon?: string
}

export interface LocationUpdateResponse {
  dog_id: number; saved_at: string
  dangers_nearby: DangerReport[]; geofence_triggered: boolean
  closest_danger_m: number | null
}

export interface DogBrief {
  id: number; name: string
  photo_url: string | null; breed: string | null
}

export interface MatchListItem {
  id: number; dog_from: DogBrief; dog_to: DogBrief
  status: MatchStatus; last_message: string | null
  last_message_at: string | null; unread_count: number
  created_at: string
}

export interface MessagePublic {
  id: number; match_id: number; sender_dog_id: number
  content: string; is_read: boolean; created_at: string
}

export interface WSEnvelope {
  type: WSMessageType; payload: Record<string, unknown>
  sender_dog_id?: number | null; match_id?: number | null
  timestamp?: string | null
}
