# 🐾 HauSpot — Bezpieczne Spacery z Psem

Aplikacja dla właścicieli psów z geofencingiem zagrożeń, Dog-Tinder i czatem real-time.

## ✨ Funkcje

- 🗺️ **Mapa geofencingowa** — CartoDB dark theme, alerty zagrożeń w promieniu 500m
- 🐾 **Dog-Tinder** — swipe karty psów z animacjami framer-motion
- 💬 **Czat real-time** — WebSocket z polling fallback, wskaźnik typing
- 👤 **Profil** — zarządzanie profilem psa i ustawieniami

---

## 🚀 Deploy na Vercel (ZALECANY — 5 minut)

### 1. Przygotowanie

```bash
# Upewnij się, że masz Node.js 20+ i Git
node --version
git --version
```

### 2. Wgraj projekt na GitHub

```bash
git init
git add .
git commit -m "HauSpot v1.0"
gh repo create hauspot --public --push
# lub użyj GitHub Desktop
```

### 3. Deploy na Vercel

1. Wejdź na **vercel.com** → "New Project"
2. Importuj repozytorium z GitHub
3. Framework: **Next.js** (auto-detected)
4. Kliknij **Deploy** — gotowe!

> **Tryb demo**: Aplikacja działa bez backendu używając mock danych.  
> Dane nie są zapisywane między sesjami, ale wszystkie funkcje są widoczne.

### Opcjonalnie — backend na Railway

```bash
# 1. Zainstaluj Railway CLI
npm install -g @railway/cli

# 2. Zaloguj się
railway login

# 3. Deploy całego stacku
railway up --docker-compose docker-compose.yml
```

---

## 💻 Lokalne uruchomienie

```bash
# Zainstaluj zależności
npm install

# Uruchom w trybie dev
npm run dev

# Otwórz http://localhost:3000
```

### Z pełnym backendem (FastAPI + PostgreSQL)

```bash
# Wymagania: Docker Desktop

cp .env.example .env.local
# Edytuj .env.local i ustaw hasła

docker compose up -d
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API docs: http://localhost:8000/docs
```

---

## 📁 Struktura projektu

```
hauspot/
├── app/
│   ├── map/          # Mapa z geofencingiem
│   ├── match/        # Dog-Tinder
│   ├── chat/         # Lista czatów + okno czatu
│   ├── profile/      # Profil psa
│   └── api/          # Next.js API routes (mock backend)
├── components/
│   ├── map/          # HauSpotMap, DogMarker, DangerMarker
│   ├── tinder/       # DogTinder, DogCard, MatchModal
│   ├── chat/         # ChatWindow, ChatList
│   └── layout/       # BottomNav (AppShell)
├── hooks/
│   ├── useGeolocation.ts   # GPS + geofencing
│   ├── useDogTinder.ts     # Stan swipe'owania
│   └── useWebSocket.ts     # WS + polling fallback
└── lib/
    ├── api.ts          # Warstwa API
    ├── constants.ts    # Kolory, stałe
    └── mock-data.ts    # Dane demo
```

---

## 🛠️ Stack technologiczny

| Warstwa   | Technologia                           |
|-----------|---------------------------------------|
| Frontend  | Next.js 14, React 18, TypeScript      |
| Mapa      | Leaflet + react-leaflet (CartoDB)     |
| Animacje  | Framer Motion                         |
| Czat      | WebSocket + polling fallback          |
| Backend   | FastAPI + SQLAlchemy + asyncpg        |
| Baza      | PostgreSQL 16 + PostGIS 3.4           |
| Cache/WS  | Redis (pub/sub)                       |
| Deploy    | Vercel (frontend) + Railway (backend) |

---

## 🔑 Zmienne środowiskowe

```env
# Opcjonalne — bez nich działa tryb demo
NEXT_PUBLIC_API_URL=https://twoj-backend.railway.app
NEXT_PUBLIC_WS_URL=wss://twoj-backend.railway.app
```

---

## 📸 Design System

- **Kolor główny**: `#F97316` (hau-orange)
- **Tło**: `#0F172A` (dark slate)
- **Font**: Nunito (Google Fonts)
- **Mapa**: CartoDB Dark tiles
- **Promień geofencingu**: 500m

---

*HauSpot — Projekt zaliczeniowy* 🐾
