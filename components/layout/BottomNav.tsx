'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/map',     label: 'Mapa',   icon: '🗺️' },
  { href: '/match',   label: 'Znajdź', icon: '🐾' },
  { href: '/chat',    label: 'Czaty',  icon: '💬' },
  { href: '/profile', label: 'Profil', icon: '🐕' },
]

export function AppShell({ children, badge = {} }: { children: React.ReactNode; badge?: Record<string, number> }) {
  const pathname = usePathname()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: '#F8FAFC' }}>
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {children}
      </div>
      <nav style={{
        display: 'flex', background: '#FFFFFF',
        borderTop: '1px solid #E2E8F0',
        paddingBottom: 'env(safe-area-inset-bottom)',
        flexShrink: 0,
        boxShadow: '0 -2px 12px rgba(0,0,0,0.06)',
      }}>
        {NAV_ITEMS.map(item => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
          const badgeCount = badge[item.href] ?? 0
          return (
            <Link key={item.href} href={item.href} style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              padding: '10px 0 8px', textDecoration: 'none',
              position: 'relative', transition: 'opacity 0.15s',
            }}>
              <span style={{ position: 'relative', fontSize: 22, lineHeight: 1 }}>
                {item.icon}
                {badgeCount > 0 && (
                  <span style={{
                    position: 'absolute', top: -4, right: -6,
                    background: '#EF4444', color: '#fff',
                    borderRadius: '50%', width: 16, height: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 9, fontWeight: 700, fontFamily: 'Nunito, sans-serif',
                  }}>{badgeCount > 9 ? '9+' : badgeCount}</span>
                )}
              </span>
              <span style={{
                fontSize: 10, marginTop: 3, fontFamily: 'Nunito, sans-serif', fontWeight: 700,
                color: isActive ? '#F97316' : '#94A3B8',
                transition: 'color 0.15s',
              }}>{item.label}</span>
              {isActive && (
                <span style={{
                  position: 'absolute', bottom: 0, left: '50%',
                  transform: 'translateX(-50%)',
                  width: 24, height: 3, background: '#F97316',
                  borderRadius: '2px 2px 0 0',
                }} />
              )}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
