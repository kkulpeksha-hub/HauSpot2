'use client'
import { useState, useEffect, useCallback } from 'react'
import { getSession, getDogProfile, logout as doLogout } from '@/lib/local-auth'
import type { AuthSession, StoredDog } from '@/lib/local-auth'

export interface AuthState {
  session: AuthSession | null
  dog: StoredDog | null
  isLoading: boolean
  isLoggedIn: boolean
  hasDog: boolean
  refresh: () => void
  logout: () => void
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [dog, setDog]         = useState<StoredDog | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refresh = useCallback(() => {
    const s = getSession()
    setSession(s)
    if (s) setDog(getDogProfile(s.user_id))
    else setDog(null)
    setIsLoading(false)
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const logout = useCallback(() => {
    doLogout()
    setSession(null)
    setDog(null)
  }, [])

  return {
    session, dog, isLoading,
    isLoggedIn: !!session,
    hasDog: !!dog,
    refresh, logout,
  }
}
