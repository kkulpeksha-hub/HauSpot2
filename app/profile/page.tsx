'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/BottomNav'
import { useAuth } from '@/hooks/useAuth'
import { saveDogProfile } from '@/lib/local-auth'

function EnergyBar({ level }: { level: number }) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {[1,2,3,4,5].map(i => <div key={i} style={{ height: 6, flex: 1, borderRadius: 3, background: i <= level ? '#F97316' : '#F1F5F9' }} />)}
    </div>
  )
}

export default function ProfilePage() {
  const router = useRouter()
  const { session, dog, refresh, logout } = useAuth()
  const [editing, setEditing] = useState(false)
  const [dogName, setDogName] = useState('')
  const [breed, setBreed]     = useState('')
  const [age, setAge]         = useState('')
  const [weight, setWeight]   = useState('')
  const [energy, setEnergy]   = useState(3)
  const [bio, setBio]         = useState('')
  const [saving, setSaving]   = useState(false)
  const [activeTab, setActiveTab] = useState<'pies' | 'konto'>('pies')

  useEffect(() => {
    if (!session) { router.push('/login'); return }
    if (dog) { setDogName(dog.name); setBreed(dog.breed); setAge(String(dog.age)); setWeight(String(dog.weight_kg)); setEnergy(dog.energy_level); setBio(dog.bio) }
  }, [session, dog, router])

  const handleSave = async () => {
    if (!session || !dogName) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 300))
    saveDogProfile({ user_id: session.user_id, name: dogName, breed, age: parseInt(age)||3, weight_kg: parseFloat(weight)||15, energy_level: energy, bio, photo_url: dog?.photo_url ?? '' })
    refresh(); setSaving(false); setEditing(false)
  }

  const handleLogout = () => { logout(); router.push('/login') }

  if (!session || !dog) return (
    <div style={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC' }}>
      <div style={{ width: 32, height: 32, border: '3px solid #F97316', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  const stats = [{ label: 'Spacery', value: '24', icon: '🗺️' }, { label: 'Dopasowania', value: '3', icon: '🐾' }, { label: 'Zgłoszenia', value: '2', icon: '⚠️' }]

  const inp = { style: { width: '100%', padding: '10px 14px', background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, color: '#0F172A', fontSize: 14, fontFamily: 'Nunito, sans-serif', outline: 'none', boxSizing: 'border-box' as const } }

  return (
    <AppShell>
      <div style={{ height: '100%', overflowY: 'auto', background: '#F8FAFC' }}>
        {/* Hero */}
        <div style={{ background: 'linear-gradient(180deg, #FFF7ED 0%, #F8FAFC 100%)', padding: '28px 16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 88, height: 88, borderRadius: '50%', border: '3px solid #F97316', overflow: 'hidden', background: '#F1F5F9', boxShadow: '0 0 0 6px rgba(249,115,22,0.1)' }}>
            {dog.photo_url ? <img src={dog.photo_url} alt={dog.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>🐕</span>}
          </div>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: 22, fontWeight: 900, color: '#0F172A', fontFamily: 'Nunito, sans-serif', margin: 0 }}>{dog.name}</h1>
            <p style={{ fontSize: 13, color: '#64748B', fontFamily: 'Nunito, sans-serif', marginTop: 2 }}>{dog.breed} • {dog.age} {dog.age === 1 ? 'rok' : 'lata'}</p>
            <p style={{ fontSize: 12, color: '#94A3B8', marginTop: 2 }}>👤 {session.display_name} · {session.email}</p>
          </div>
          <div style={{ display: 'flex', gap: 1, width: '100%', maxWidth: 300, borderRadius: 12, overflow: 'hidden', marginTop: 4 }}>
            {stats.map(s => (
              <div key={s.label} style={{ flex: 1, background: '#FFFFFF', padding: '10px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <span style={{ fontSize: 18 }}>{s.icon}</span>
                <span style={{ fontSize: 17, fontWeight: 900, color: '#F97316', fontFamily: 'Nunito, sans-serif' }}>{s.value}</span>
                <span style={{ fontSize: 10, color: '#94A3B8', fontFamily: 'Nunito, sans-serif' }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
          {(['pies', 'konto'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ flex: 1, padding: '12px 0', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: 13, color: activeTab === tab ? '#F97316' : '#94A3B8', borderBottom: `2px solid ${activeTab === tab ? '#F97316' : 'transparent'}`, transition: 'all 0.2s' }}>
              {tab === 'pies' ? '🐕 Profil psa' : '👤 Konto'}
            </button>
          ))}
        </div>

        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {activeTab === 'pies' ? (
            <>
              {!editing ? (
                <>
                  <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <div style={{ padding: '10px 16px', fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid #F1F5F9' }}>Dane psa</div>
                    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {[['Imię', dog.name], ['Rasa', dog.breed], ['Wiek', `${dog.age} lat`], ['Waga', `${dog.weight_kg} kg`]].map(([l, v]) => (
                        <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 13, color: '#94A3B8', fontFamily: 'Nunito, sans-serif' }}>{l}</span>
                          <span style={{ fontSize: 14, fontWeight: 600, color: '#334155', fontFamily: 'Nunito, sans-serif' }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Poziom energii</div>
                    <div style={{ marginBottom: 6 }}><span style={{ fontSize: 13, color: '#F97316', fontWeight: 700 }}>{['Bardzo spokojna','Spokojna','Umiarkowana','Aktywna','Hiperaktywna'][dog.energy_level-1]} ({dog.energy_level}/5)</span></div>
                    <EnergyBar level={dog.energy_level} />
                  </div>
                  {dog.bio && <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}><div style={{ fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Bio</div><p style={{ fontSize: 14, color: '#334155', lineHeight: 1.5, margin: 0 }}>{dog.bio}</p></div>}
                  <button onClick={() => setEditing(true)} style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)', border: 'none', borderRadius: 14, padding: '14px 0', color: '#fff', fontWeight: 800, fontSize: 15, fontFamily: 'Nunito, sans-serif', cursor: 'pointer', width: '100%', boxShadow: '0 4px 12px rgba(249,115,22,0.3)' }}>✏️ Edytuj profil</button>
                </>
              ) : (
                <>
                  <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <div><label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Imię psa</label><input {...inp} value={dogName} onChange={e => setDogName(e.target.value)} /></div>
                    <div><label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Rasa</label><input {...inp} value={breed} onChange={e => setBreed(e.target.value)} /></div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <div style={{ flex: 1 }}><label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Wiek</label><input {...inp} type="number" value={age} onChange={e => setAge(e.target.value)} /></div>
                      <div style={{ flex: 1 }}><label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Waga (kg)</label><input {...inp} type="number" value={weight} onChange={e => setWeight(e.target.value)} /></div>
                    </div>
                    <div><label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Poziom energii: {energy}/5</label>
                      <input type="range" min={1} max={5} value={energy} onChange={e => setEnergy(Number(e.target.value))} style={{ width: '100%', accentColor: '#F97316' }} />
                    </div>
                    <div><label style={{ fontSize: 12, fontWeight: 700, color: '#64748B', display: 'block', marginBottom: 5 }}>Bio</label><textarea value={bio} onChange={e => setBio(e.target.value)} rows={3} style={{ width: '100%', padding: '10px 14px', background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: 10, color: '#0F172A', fontSize: 14, fontFamily: 'Nunito, sans-serif', outline: 'none', resize: 'none', boxSizing: 'border-box' }} /></div>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setEditing(false)} style={{ flex: 1, background: 'transparent', border: '1.5px solid #E2E8F0', borderRadius: 14, padding: '12px 0', color: '#64748B', fontWeight: 700, fontSize: 14, fontFamily: 'Nunito, sans-serif', cursor: 'pointer' }}>Anuluj</button>
                    <button onClick={handleSave} disabled={saving} style={{ flex: 2, background: 'linear-gradient(135deg, #F97316, #EA580C)', border: 'none', borderRadius: 14, padding: '12px 0', color: '#fff', fontWeight: 800, fontSize: 14, fontFamily: 'Nunito, sans-serif', cursor: 'pointer' }}>{saving ? '⏳ Zapisuję…' : '✓ Zapisz zmiany'}</button>
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ padding: '10px 16px', fontSize: 11, fontWeight: 800, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid #F1F5F9' }}>Konto</div>
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[['Imię', session.display_name], ['Email', session.email]].map(([l, v]) => (
                    <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, color: '#94A3B8' }}>{l}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#334155' }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 16, padding: 16 }}>
                <p style={{ fontSize: 12, color: '#94A3B8', marginBottom: 12, lineHeight: 1.5 }}>Dane są przechowywane lokalnie w Twojej przeglądarce. Wylogowanie usunie sesję, ale Twój profil zostanie zachowany.</p>
                <button onClick={handleLogout} style={{ background: 'transparent', border: '1.5px solid #FCA5A5', borderRadius: 12, padding: '12px 0', color: '#EF4444', fontWeight: 700, fontSize: 14, fontFamily: 'Nunito, sans-serif', cursor: 'pointer', width: '100%' }}>Wyloguj się</button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}
