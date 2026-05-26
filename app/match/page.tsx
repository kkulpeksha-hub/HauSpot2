'use client'
import { AppShell } from '@/components/layout/BottomNav'
import { DogTinder } from '@/components/tinder/DogTinder'
import { useGeolocation } from '@/hooks/useGeolocation'

export default function MatchPage() {
  const { position } = useGeolocation({ dogId: 1 })
  return (
    <AppShell>
      <DogTinder position={position} />
    </AppShell>
  )
}
