'use client'
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { register, login, saveDogProfile, getSession, hasDogProfile } from '@/lib/local-auth'

type Step = 'auth' | 'dog-profile'

const BREEDS = ['Golden Retriever','Labrador','Husky Syberyjski','Owczarek Niemiecki','Buldog Francuski','Pudel','Beagle','Shih Tzu','Border Collie','Jack Russell','Yorkshire Terrier','Chihuahua','Maltańczyk','Szpic Miniaturowy','Jamnik','Bokser','Rottweiler','Cocker Spaniel','Corgi','Mieszaniec','Inna rasa']

const ENERGY_OPTS = [
  { v: 1, label: 'Bardzo spokojna 😴', desc: 'Preferuje spacerki po mieszkaniu' },
  { v: 2, label: 'Spokojna 🐢',        desc: 'Krótkie spacery wystarczą' },
  { v: 3, label: 'Umiarkowana 🐕',     desc: 'Godzinny spacer dziennie' },
  { v: 4, label: 'Aktywna 🏃',         desc: 'Dużo ruchu i zabawy' },
  { v: 5, label: 'Hiperaktywna ⚡',    desc: 'Bieganie, sport, nie zatrzymuje się!' },
]

const DOG_PHOTOS = [
  'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&q=80',
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80',
  'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=400&q=80',
  'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400&q=80',
  'https://images.unsplash.com/photo-1530041539828-114de669390e?w=400&q=80',
  'https://images.unsplash.com/photo-1583511655826-05700d52f4d9?w=400&q=80',
]

export default function LoginPage() {
  const router = useRouter()
  const [step, setStep]       = useState<Step>('auth')
  const [mode, setMode]       = useState<'login' | 'register'>('login')
  const [email, setEmail]     = useState('')
  const [password, setPassword] = useState('')
  const [confirmPw, setConfirmPw] = useState('')
  const [name, setName]       = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  // Dog profile
  const [dogName, setDogName]     = useState('')
  const [breed, setBreed]         = useState('')
  const [age, setAge]             = useState('3')
  const [weight, setWeight]       = useState('15')
  const [energy, setEnergy]       = useState(3)
  const [bio, setBio]             = useState('')
  const [photoIdx, setPhotoIdx]   = useState(0)

  useEffect(() => {
    const s = getSession()
    if (s) {
      if (hasDogProfile(s.user_id)) router.push('/map')
      else setStep('dog-profile')
    }
  }, [router])

  // ── Logowanie / rejestracja ──────────────────────────────────────────────
  const handleAuth = async () => {
    if (!email || !password) { setError('Wypełnij wszystkie pola'); return }
    if (mode === 'register') {
      if (!name.trim()) { setError('Wpisz swoje imię'); return }
      if (password.length < 6) { setError('Hasło musi mieć min. 6 znaków'); return }
      if (password !== confirmPw) { setError('Hasła się nie zgadzają'); return }
    }
    setLoading(true); setError('')
    await new Promise(r => setTimeout(r, 400)) // naturalne opóźnienie
    const result = mode === 'login'
      ? login(email, password)
      : register(email, password, name)
    setLoading(false)
    if (!result.ok) { setError(result.error); return }
    if (hasDogProfile(result.session.user_id)) router.push('/map')
    else setStep('dog-profile')
  }

  // ── Zapis profilu psa ────────────────────────────────────────────────────
  const handleSaveDog = async () => {
    if (!dogName.trim()) { setError('Wpisz imię psa'); return }
    if (!breed) { setError('Wybierz rasę'); return }
    setLoading(true); setError('')
    const session = getSession()!
    await new Promise(r => setTimeout(r, 400))
    saveDogProfile({
      user_id: session.user_id,
      name: dogName.trim(), breed,
      age: parseInt(age) || 3,
      weight_kg: parseFloat(weight) || 15,
      energy_level: energy,
      bio: bio.trim(),
      photo_url: DOG_PHOTOS[photoIdx],
    })
    setLoading(false)
    router.push('/map')
  }

  const inputStyle: React.CSSProperties = { width: '100%', padding: '12px 16px', background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 12, color: '#0F172A', fontSize: 15, fontFamily: 'Nunito, sans-serif', outline: 'none', boxSizing: 'border-box' }
  const inputEvents = {
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = '#F97316'),
    onBlur:  (e: React.FocusEvent<HTMLInputElement>) => (e.target.style.borderColor = '#E2E8F0'),
  }
  const inp = () => ({ style: inputStyle, ...inputEvents })

  // ── DOG PROFILE STEP ──────────────────────────────────────────────────────
  if (step === 'dog-profile') {
    return (
      <div style={{ minHeight: '100dvh', background: 'linear-gradient(135deg, #FFF7ED 0%, #F8FAFC 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px', fontFamily: 'Nunito, sans-serif' }}>
        <div style={{ width: '100%', maxWidth: 440, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 24, padding: 28, boxShadow: '0 4px 32px rgba(0,0,0,0.08)' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🐕</div>
            <h2 style={{ fontSize: 22, fontWeight: 900, color: '#0F172A', margin: 0 }}>Stwórz profil psa</h2>
            <p style={{ fontSize: 13, color: '#94A3B8', marginTop: 4 }}>Inni właściciele zobaczą ten profil</p>
          </div>

          {/* Wybór zdjęcia */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 10 }}>Zdjęcie profilowe</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {DOG_PHOTOS.map((url, i) => (
                <div key={i} onClick={() => setPhotoIdx(i)} style={{ width: 56, height: 56, borderRadius: '50%', overflow: 'hidden', cursor: 'pointer', border: `3px solid ${i === photoIdx ? '#F97316' : '#E2E8F0'}`, transition: 'border 0.2s', flexShrink: 0 }}>
                  <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>Imię psa *</label>
              <input {...inp()} type="text" placeholder="np. Burek, Luna, Max…" value={dogName} onChange={e => setDogName(e.target.value)} />
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>Rasa *</label>
              <select value={breed} onChange={e => setBreed(e.target.value)} style={{ width: '100%', padding: '12px 16px', background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 12, color: breed ? '#0F172A' : '#94A3B8', fontSize: 15, fontFamily: 'Nunito, sans-serif', outline: 'none', cursor: 'pointer' }}>
                <option value="">Wybierz rasę…</option>
                {BREEDS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>Wiek (lata)</label>
                <input {...inp()} type="number" min="0" max="25" value={age} onChange={e => setAge(e.target.value)} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>Waga (kg)</label>
                <input {...inp()} type="number" min="0" max="100" step="0.5" value={weight} onChange={e => setWeight(e.target.value)} />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>Poziom energii</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {ENERGY_OPTS.map(o => (
                  <div key={o.v} onClick={() => setEnergy(o.v)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 12, border: `1.5px solid ${energy === o.v ? '#F97316' : '#E2E8F0'}`, background: energy === o.v ? '#FFF7ED' : '#F8FAFC', cursor: 'pointer', transition: 'all 0.15s' }}>
                    <span style={{ fontSize: 16 }}>{energy === o.v ? '●' : '○'}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: energy === o.v ? '#F97316' : '#0F172A' }}>{o.label}</div>
                      <div style={{ fontSize: 11, color: '#94A3B8' }}>{o.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>Bio (opcjonalne)</label>
              <textarea
                rows={3}
                placeholder="Kilka słów o Twoim psie…"
                value={bio}
                onChange={e => setBio(e.target.value)}
                onFocus={e => (e.target.style.borderColor = '#F97316')}
                onBlur={e => (e.target.style.borderColor = '#E2E8F0')}
                style={{ width: '100%', padding: '12px 16px', background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 12, color: '#0F172A', fontSize: 14, fontFamily: 'Nunito, sans-serif', outline: 'none', resize: 'none', boxSizing: 'border-box' }}
              />
            </div>

            {error && <p style={{ fontSize: 12, color: '#EF4444', margin: 0, fontWeight: 600 }}>{error}</p>}

            <button onClick={handleSaveDog} disabled={loading} style={{ padding: '15px 0', border: 'none', borderRadius: 14, cursor: loading ? 'wait' : 'pointer', background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff', fontWeight: 800, fontSize: 16, fontFamily: 'Nunito, sans-serif', marginTop: 4, boxShadow: '0 4px 12px rgba(249,115,22,0.3)' }}>
              {loading ? '⏳ Zapisuję…' : '🐾 Stwórz profil i wejdź do HauSpot →'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── AUTH STEP ─────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100dvh', background: 'linear-gradient(135deg, #FFF7ED 0%, #F8FAFC 50%, #FFF1E6 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 16px', fontFamily: 'Nunito, sans-serif' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🐾</div>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: '#F97316', margin: 0 }}>HauSpot</h1>
        <p style={{ fontSize: 14, color: '#94A3B8', marginTop: 4 }}>Bezpieczne spacery dla Twojego psa</p>
      </div>

      <div style={{ width: '100%', maxWidth: 400, background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 24, padding: 28, boxShadow: '0 4px 32px rgba(0,0,0,0.08)' }}>
        {/* Tabs */}
        <div style={{ display: 'flex', background: '#F8FAFC', borderRadius: 12, padding: 4, marginBottom: 24 }}>
          {(['login', 'register'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError('') }} style={{ flex: 1, padding: '9px 0', border: 'none', cursor: 'pointer', background: mode === m ? '#F97316' : 'transparent', color: mode === m ? '#fff' : '#94A3B8', borderRadius: 10, fontWeight: 800, fontSize: 13, fontFamily: 'Nunito, sans-serif', transition: 'all 0.2s', boxShadow: mode === m ? '0 2px 8px rgba(249,115,22,0.3)' : 'none' }}>
              {m === 'login' ? '🔑 Zaloguj się' : '✨ Zarejestruj'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Twoje imię</label>
              <input {...inp()} type="text" placeholder="np. Ania, Piotr…" value={name} onChange={e => setName(e.target.value)} />
            </div>
          )}

          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Email</label>
            <input {...inp()} type="email" placeholder="twoj@email.pl" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAuth()} />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Hasło {mode === 'register' && <span style={{ color: '#94A3B8', fontWeight: 400 }}>(min. 6 znaków)</span>}</label>
            <input {...inp()} type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAuth()} />
          </div>

          {mode === 'register' && (
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Powtórz hasło</label>
              <input {...inp()} type="password" placeholder="••••••••" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAuth()} />
            </div>
          )}

          {error && <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#EF4444', fontWeight: 600 }}>⚠️ {error}</div>}

          <button onClick={handleAuth} disabled={loading} style={{ padding: '15px 0', border: 'none', borderRadius: 14, cursor: loading ? 'wait' : 'pointer', background: 'linear-gradient(135deg, #F97316, #EA580C)', color: '#fff', fontWeight: 800, fontSize: 16, fontFamily: 'Nunito, sans-serif', marginTop: 4, boxShadow: '0 4px 12px rgba(249,115,22,0.3)', transition: 'opacity 0.2s', opacity: loading ? 0.8 : 1 }}>
            {loading ? '⏳ Ładowanie…' : mode === 'login' ? 'Zaloguj się →' : 'Zarejestruj się →'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
            <span style={{ fontSize: 12, color: '#94A3B8' }}>lub</span>
            <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
          </div>

          <button onClick={() => { register(`demo_${Date.now()}@hauspot.pl`, 'demo123', 'Demo User'); router.push('/map') }} style={{ padding: '12px 0', border: '1.5px solid #E2E8F0', borderRadius: 14, cursor: 'pointer', background: '#F8FAFC', color: '#64748B', fontSize: 13, fontFamily: 'Nunito, sans-serif', fontWeight: 700, transition: 'all 0.2s' }}>
            🐕 Wejdź bez rejestracji (demo)
          </button>
        </div>
      </div>

      {/* Info o miastach */}
      <div style={{ marginTop: 24, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['Warszawa','Kraków','Wrocław','Poznań','Gdańsk','Łódź'].map(city => (
          <span key={city} style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 20, padding: '4px 12px', fontSize: 11, color: '#F97316', fontWeight: 700 }}>📍 {city}</span>
        ))}
      </div>
      <p style={{ fontSize: 11, color: '#CBD5E1', marginTop: 12, textAlign: 'center' }}>Zagrożenia w 8 miastach Polski · HauSpot v2.0</p>
    </div>
  )
}
