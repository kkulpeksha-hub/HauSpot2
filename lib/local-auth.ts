/**
 * HauSpot — system autoryzacji oparty na localStorage
 * Działa w pełni po stronie klienta (bez backendu).
 * Dane są zapisywane w przeglądarce użytkownika.
 */

export interface StoredUser {
  id: string
  email: string
  display_name: string
  password_hash: string
  created_at: string
}

export interface StoredDog {
  id: string
  user_id: string
  name: string
  breed: string
  age: number
  weight_kg: number
  energy_level: number
  bio: string
  photo_url: string
  created_at: string
}

export interface AuthSession {
  user_id: string
  email: string
  display_name: string
  token: string
}

// ── Proste hashowanie hasła (dla demo) ───────────────────────────────────────
function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(36)
}

// ── Klucze localStorage ───────────────────────────────────────────────────────
const KEYS = {
  USERS:   'hauspot_users',
  DOGS:    'hauspot_dogs',
  SESSION: 'hauspot_session',
}

// ── Pomocnicze ────────────────────────────────────────────────────────────────
function getUsers(): StoredUser[] {
  try { return JSON.parse(localStorage.getItem(KEYS.USERS) ?? '[]') } catch { return [] }
}
function getDogs(): StoredDog[] {
  try { return JSON.parse(localStorage.getItem(KEYS.DOGS) ?? '[]') } catch { return [] }
}
function saveUsers(users: StoredUser[]) {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users))
}
function saveDogs(dogs: StoredDog[]) {
  localStorage.setItem(KEYS.DOGS, JSON.stringify(dogs))
}

// ── API ───────────────────────────────────────────────────────────────────────

export function register(email: string, password: string, display_name: string): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const users = getUsers()
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: 'Ten email jest już zajęty' }
  }
  const user: StoredUser = {
    id: `u_${Date.now()}`,
    email: email.toLowerCase(),
    display_name,
    password_hash: simpleHash(password),
    created_at: new Date().toISOString(),
  }
  saveUsers([...users, user])
  const session: AuthSession = { user_id: user.id, email: user.email, display_name: user.display_name, token: `tok_${Date.now()}` }
  localStorage.setItem(KEYS.SESSION, JSON.stringify(session))
  return { ok: true, session }
}

export function login(email: string, password: string): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const users = getUsers()
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase())
  if (!user) return { ok: false, error: 'Nie znaleziono konta o tym emailu' }
  if (user.password_hash !== simpleHash(password)) return { ok: false, error: 'Nieprawidłowe hasło' }
  const session: AuthSession = { user_id: user.id, email: user.email, display_name: user.display_name, token: `tok_${Date.now()}` }
  localStorage.setItem(KEYS.SESSION, JSON.stringify(session))
  return { ok: true, session }
}

export function logout() {
  localStorage.removeItem(KEYS.SESSION)
}

export function getSession(): AuthSession | null {
  try { return JSON.parse(localStorage.getItem(KEYS.SESSION) ?? 'null') } catch { return null }
}

export function saveDogProfile(dog: Omit<StoredDog, 'id' | 'created_at'>): StoredDog {
  const dogs = getDogs()
  // Usuń stary profil psa tego użytkownika jeśli istnieje
  const filtered = dogs.filter(d => d.user_id !== dog.user_id)
  const newDog: StoredDog = { ...dog, id: `dog_${Date.now()}`, created_at: new Date().toISOString() }
  saveDogs([...filtered, newDog])
  return newDog
}

export function getDogProfile(user_id: string): StoredDog | null {
  return getDogs().find(d => d.user_id === user_id) ?? null
}

export function hasDogProfile(user_id: string): boolean {
  return getDogs().some(d => d.user_id === user_id)
}
