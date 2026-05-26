import { NextResponse } from 'next/server'
import { MOCK_DANGERS } from '@/lib/mock-data'
export async function POST(req: Request) {
  const { dog_id, lat, lng } = await req.json()
  const nearby = MOCK_DANGERS.filter(d => {
    const dlat = d.latitude - lat, dlng = d.longitude - lng
    return Math.sqrt(dlat*dlat + dlng*dlng) * 111000 < d.alert_radius_m
  })
  return NextResponse.json({ dog_id, saved_at: new Date().toISOString(), dangers_nearby: nearby, geofence_triggered: nearby.length > 0, closest_danger_m: nearby.length ? Math.min(...nearby.map(d => d.distance_m ?? 999)) : null })
}