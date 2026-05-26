import type { DogNearby, DangerReport, MatchListItem, MessagePublic } from '@/types'

export const MOCK_DOGS: DogNearby[] = [
  { id: 2, user_id: 2, name: 'Luna',    breed: 'Husky Syberyjski', age: 2, weight_kg: 22, energy_level: 5, energy_label: 'Hiperaktywna', photo_url: 'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=400&q=80', bio: 'Uwielbia śnieg i długie biegi!',       is_visible: true, latitude: 52.218,  longitude: 21.006,  distance_m: 320  },
  { id: 3, user_id: 3, name: 'Max',     breed: 'Labrador',         age: 4, weight_kg: 34, energy_level: 4, energy_label: 'Aktywny',      photo_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80', bio: 'Kocham piłkę i kąpiele.',             is_visible: true, latitude: 52.212,  longitude: 20.998,  distance_m: 480  },
  { id: 4, user_id: 4, name: 'Bella',   breed: 'Shih Tzu',         age: 3, weight_kg: 7,  energy_level: 3, energy_label: 'Umiarkowana',  photo_url: 'https://images.unsplash.com/photo-1530041539828-114de669390e?w=400&q=80', bio: 'Spokojna i przyjazna.',               is_visible: true, latitude: 52.220,  longitude: 21.010,  distance_m: 750  },
  { id: 5, user_id: 5, name: 'Rex',     breed: 'Owczarek Niem.',   age: 5, weight_kg: 38, energy_level: 5, energy_label: 'Hiperaktywny', photo_url: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400&q=80', bio: 'Trening każdego dnia.',               is_visible: true, latitude: 52.209,  longitude: 21.004,  distance_m: 920  },
  { id: 6, user_id: 6, name: 'Coco',    breed: 'Pudel',            age: 2, weight_kg: 12, energy_level: 3, energy_label: 'Umiarkowana',  photo_url: 'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?w=400&q=80', bio: 'Inteligentna i śliczna.',             is_visible: true, latitude: 52.217,  longitude: 20.996,  distance_m: 1100 },
  { id: 7, user_id: 7, name: 'Buddy',   breed: 'Beagle',           age: 3, weight_kg: 15, energy_level: 4, energy_label: 'Aktywny',      photo_url: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=400&q=80', bio: 'Tropiciel zapachu!',                  is_visible: true, latitude: 52.214,  longitude: 21.012,  distance_m: 1350 },
  { id: 8, user_id: 8, name: 'Lola',    breed: 'Buldog Francuski', age: 2, weight_kg: 11, energy_level: 2, energy_label: 'Spokojna',     photo_url: 'https://images.unsplash.com/photo-1583511655826-05700d52f4d9?w=400&q=80', bio: 'Królewskie podejście do życia.',      is_visible: true, latitude: 52.222,  longitude: 21.001,  distance_m: 1600 },
  { id: 9, user_id: 9, name: 'Charlie', breed: 'Złoty Retriever',  age: 6, weight_kg: 35, energy_level: 4, energy_label: 'Aktywny',      photo_url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&q=80', bio: 'Przyjaciel każdego człowieka.',       is_visible: true, latitude: 52.208,  longitude: 20.993,  distance_m: 1900 },
]

// ── Zagrożenia w głównych miastach Polski ─────────────────────────────────────

const EXPIRES_48H = new Date(Date.now() + 172800000).toISOString()
const EXPIRES_24H = new Date(Date.now() + 86400000).toISOString()

export const MOCK_DANGERS: DangerReport[] = [

  // ── WARSZAWA ────────────────────────────────────────────────────────────────
  {
    id: 1, danger_type: 'poison',
    description: 'Rozrzucone kulki z trucizną na trawniku przy Alejach — nieznana substancja, 2 psy zgłosiły zatrucie',
    latitude: 52.2073, longitude: 21.0198,
    alert_radius_m: 500, confirmed_count: 4,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 3600000).toISOString(), distance_m: 363,
  },
  {
    id: 2, danger_type: 'wild_animals',
    description: 'Stado agresywnych dzików przy Jeziorku Czerniakowskim — wychodzi wieczorami do parku',
    latitude: 52.1948, longitude: 21.0521,
    alert_radius_m: 500, confirmed_count: 7,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 7200000).toISOString(), distance_m: 1200,
  },
  {
    id: 3, danger_type: 'glass',
    description: 'Rozbite butelki przy wejściu do Parku Łazienkowskiego od strony Agrykoli',
    latitude: 52.2155, longitude: 21.0355,
    alert_radius_m: 300, confirmed_count: 2,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 14400000).toISOString(), distance_m: 800,
  },
  {
    id: 4, danger_type: 'ticks',
    description: 'Masowe wystąpienie kleszczy w Lesie Kabackim — leśniczówka wydała ostrzeżenie',
    latitude: 52.1285, longitude: 21.0614,
    alert_radius_m: 800, confirmed_count: 12,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 86400000).toISOString(), distance_m: null,
  },
  {
    id: 5, danger_type: 'poison',
    description: 'Kawałki kiełbasy z igłami znalezione na Polu Mokotowskim — zgłosiło 3 właścicieli',
    latitude: 52.2090, longitude: 21.0170,
    alert_radius_m: 400, confirmed_count: 3,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 5400000).toISOString(), distance_m: null,
  },
  {
    id: 6, danger_type: 'glass',
    description: 'Potłuczone szkło po nocnej imprezie na bulwarach wiślanych, Praga Południe',
    latitude: 52.2497, longitude: 21.0375,
    alert_radius_m: 300, confirmed_count: 1,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 10800000).toISOString(), distance_m: null,
  },

  // ── KRAKÓW ──────────────────────────────────────────────────────────────────
  {
    id: 7, danger_type: 'ticks',
    description: 'Ogromna ilość kleszczy na Błoniach Krakowskich — po spacerze sprawdzaj psa dokładnie',
    latitude: 50.0609, longitude: 19.9279,
    alert_radius_m: 600, confirmed_count: 9,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 43200000).toISOString(), distance_m: null,
  },
  {
    id: 8, danger_type: 'wild_animals',
    description: 'Lis z objawami wścieklizny widziany w Lesie Wolskim przy zoo',
    latitude: 50.0651, longitude: 19.8700,
    alert_radius_m: 500, confirmed_count: 5,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 21600000).toISOString(), distance_m: null,
  },
  {
    id: 9, danger_type: 'poison',
    description: 'Zatruta karma przy fontannie w Parku Jordana — kostki z nieznaną substancją',
    latitude: 50.0648, longitude: 19.9315,
    alert_radius_m: 400, confirmed_count: 2,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 18000000).toISOString(), distance_m: null,
  },

  // ── WROCŁAW ─────────────────────────────────────────────────────────────────
  {
    id: 10, danger_type: 'ticks',
    description: 'Kleszcze w Parku Szczytnickim przy ZOO — wysokie trawy przy fontannie',
    latitude: 51.1095, longitude: 17.0732,
    alert_radius_m: 500, confirmed_count: 6,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 32400000).toISOString(), distance_m: null,
  },
  {
    id: 11, danger_type: 'glass',
    description: 'Rozbite szkło na Wyspie Słodowej — po weekendowych imprezach',
    latitude: 51.1100, longitude: 17.0415,
    alert_radius_m: 300, confirmed_count: 3,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 28800000).toISOString(), distance_m: null,
  },

  // ── POZNAŃ ──────────────────────────────────────────────────────────────────
  {
    id: 12, danger_type: 'wild_animals',
    description: 'Agresywne dziki w Parku Cytadela wieczorami — unikaj po zmroku',
    latitude: 52.4162, longitude: 16.9335,
    alert_radius_m: 500, confirmed_count: 8,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 54000000).toISOString(), distance_m: null,
  },
  {
    id: 13, danger_type: 'poison',
    description: 'Kulki z trutką na szczury rozrzucone w Parku Sołackim po remoncie',
    latitude: 52.4215, longitude: 16.9008,
    alert_radius_m: 400, confirmed_count: 4,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 72000000).toISOString(), distance_m: null,
  },

  // ── GDAŃSK ──────────────────────────────────────────────────────────────────
  {
    id: 14, danger_type: 'ticks',
    description: 'Masowe kleszcze w Parku Oliwskim — szczególnie przy strumieniu',
    latitude: 54.3980, longitude: 18.5629,
    alert_radius_m: 600, confirmed_count: 11,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 64800000).toISOString(), distance_m: null,
  },
  {
    id: 15, danger_type: 'glass',
    description: 'Potłuczone butelki na plaży w Brzeźnie — uważaj na łapy!',
    latitude: 54.4019, longitude: 18.5685,
    alert_radius_m: 300, confirmed_count: 2,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 14400000).toISOString(), distance_m: null,
  },

  // ── ŁÓDŹ ────────────────────────────────────────────────────────────────────
  {
    id: 16, danger_type: 'wild_animals',
    description: 'Szczury w Parku Łagiewnickim przy stawach — psy wchodzą w zainfekowane miejsca',
    latitude: 51.7268, longitude: 19.4700,
    alert_radius_m: 400, confirmed_count: 3,
    expires_at: EXPIRES_24H, created_at: new Date(Date.now() - 90000000).toISOString(), distance_m: null,
  },

  // ── KATOWICE ────────────────────────────────────────────────────────────────
  {
    id: 17, danger_type: 'poison',
    description: 'Zatruta karma znaleziona w Parku Kościuszki przy altankach',
    latitude: 50.2631, longitude: 19.0200,
    alert_radius_m: 400, confirmed_count: 2,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 36000000).toISOString(), distance_m: null,
  },

  // ── SZCZECIN ────────────────────────────────────────────────────────────────
  {
    id: 18, danger_type: 'ticks',
    description: 'Kleszcze w Lesie Arkońskim — całe tereny zielone objęte ostrzeżeniem sanepidu',
    latitude: 53.4274, longitude: 14.5169,
    alert_radius_m: 700, confirmed_count: 14,
    expires_at: EXPIRES_48H, created_at: new Date(Date.now() - 108000000).toISOString(), distance_m: null,
  },
]

export const MOCK_MY_DOG = {
  id: 1, user_id: 1, name: 'Burek', breed: 'Golden Retriever',
  age: 3, weight_kg: 32.5, energy_level: 5, energy_label: 'Hiperaktywny',
  photo_url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&q=80',
  bio: 'Uwielbiam biegać po parku i pływać!', is_visible: true,
}

export const MOCK_MATCHES: MatchListItem[] = [
  { id: 1, dog_from: { id: 1, name: 'Burek', photo_url: MOCK_MY_DOG.photo_url, breed: 'Golden Retriever' }, dog_to: { id: 2, name: 'Luna', photo_url: MOCK_DOGS[0].photo_url, breed: 'Husky Syberyjski' }, status: 'matched', last_message: 'Hej! Może spotkamy się jutro w parku? 🐾', last_message_at: new Date(Date.now() - 600000).toISOString(), unread_count: 1, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 2, dog_from: { id: 1, name: 'Burek', photo_url: MOCK_MY_DOG.photo_url, breed: 'Golden Retriever' }, dog_to: { id: 3, name: 'Max',  photo_url: MOCK_DOGS[1].photo_url, breed: 'Labrador' },         status: 'matched', last_message: 'Super, że Burek też lubi piłkę!',         last_message_at: new Date(Date.now() - 3600000).toISOString(),  unread_count: 0, created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: 3, dog_from: { id: 1, name: 'Burek', photo_url: MOCK_MY_DOG.photo_url, breed: 'Golden Retriever' }, dog_to: { id: 5, name: 'Rex',  photo_url: MOCK_DOGS[3].photo_url, breed: 'Owczarek Niem.' },   status: 'matched', last_message: null,                                    last_message_at: null,                                           unread_count: 0, created_at: new Date(Date.now() - 259200000).toISOString() },
]

export const MOCK_MESSAGES: Record<number, MessagePublic[]> = {
  1: [
    { id: 1, match_id: 1, sender_dog_id: 2, content: 'Cześć Burek! Podobasz mi się 🐾',                                     is_read: true,  created_at: new Date(Date.now() - 86000000).toISOString() },
    { id: 2, match_id: 1, sender_dog_id: 1, content: 'Hej Luna! Też mi się podobasz! Gdzie chodzisz na spacery?',           is_read: true,  created_at: new Date(Date.now() - 85000000).toISOString() },
    { id: 3, match_id: 1, sender_dog_id: 2, content: 'Głównie Pole Mokotowskie! Znasz?',                                     is_read: true,  created_at: new Date(Date.now() - 84000000).toISOString() },
    { id: 4, match_id: 1, sender_dog_id: 1, content: 'Tak! Świetne miejsce 🌿 Uważaj tam teraz — są zgłoszenia o truciźnie', is_read: true,  created_at: new Date(Date.now() - 83000000).toISOString() },
    { id: 5, match_id: 1, sender_dog_id: 2, content: 'Hej! Może spotkamy się jutro w parku? 🐾',                            is_read: false, created_at: new Date(Date.now() - 600000).toISOString() },
  ],
  2: [
    { id: 6, match_id: 2, sender_dog_id: 3, content: 'Yo Burek! Widziałem że lubisz aportowanie!',  is_read: true, created_at: new Date(Date.now() - 172000000).toISOString() },
    { id: 7, match_id: 2, sender_dog_id: 1, content: 'Tak! Mogę biegać godzinami za piłką 😄',      is_read: true, created_at: new Date(Date.now() - 171000000).toISOString() },
    { id: 8, match_id: 2, sender_dog_id: 3, content: 'Super, że Burek też lubi piłkę!',             is_read: true, created_at: new Date(Date.now() - 3600000).toISOString() },
  ],
  3: [],
}
