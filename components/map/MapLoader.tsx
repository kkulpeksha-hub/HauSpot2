/**
 * MapLoader — bezpieczny wrapper dla HauSpotMap
 *
 * Leaflet używa `window`, `document` i `navigator` — nie istnieją w Node.js (SSR).
 * dynamic() z { ssr: false } gwarantuje że kod Leaflet wykona się TYLKO w przeglądarce.
 *
 * Użycie (zamiast bezpośredniego importu HauSpotMap):
 *   import { MapLoader } from '@/components/map/MapLoader'
 *   <MapLoader dogPosition={pos} activeDog={dog} dangers={dangers} ... />
 */
import dynamic from 'next/dynamic'

export const MapLoader = dynamic(
  () => import('./HauSpotMap'),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F8FAFC',
          borderRadius: '0.75rem',
          border: '1px solid #E2E8F0',
        }}
        aria-label="Ładowanie mapy..."
      >
        <div style={{ textAlign: 'center', color: '#64748B' }}>
          <div
            style={{
              fontSize: 32,
              marginBottom: 8,
              animation: 'spin 1s linear infinite',
            }}
          >
            🐾
          </div>
          <p style={{ fontSize: 13, fontFamily: 'Nunito, sans-serif' }}>
            Ładowanie mapy…
          </p>
        </div>
      </div>
    ),
  },
)
