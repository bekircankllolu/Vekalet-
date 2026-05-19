# Vefa / MezarBakım

İstanbul'da yaşayıp sevdiklerinin mezarı başka şehirde olan kişileri, yerelde mezar bakım hizmeti verebilecek provider'larla buluşturan marketplace başlangıç projesi.

## Yapı

```text
apps/
  api/      Fastify + TypeScript API
  mobile/   Expo React Native uygulaması
  admin/    Vite + React + Tailwind admin paneli
  web/      Vite + React + Tailwind kullanıcı web sitesi
packages/
  shared-types/  Ortak TypeScript tipleri ve fiyat hesaplama
supabase/
  migrations/    PostgreSQL tablo, enum, RLS ve storage tanımları
  seed.sql       Hizmet kataloğu ve ekstralar
```

## İlk Kurulum

```bash
npm install
cp .env.example .env
```

`.env` içinde en az şu değerler doldurulmalı:

```bash
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
JWT_SECRET=
```

Mobil için `apps/mobile` tarafında Expo public değişkenleri gerekir:

```bash
EXPO_PUBLIC_API_URL=http://localhost:4000
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

## Komutlar

```bash
npm run dev -w @mezarbakim/api
npm run dev -w @mezarbakim/admin
npm run dev -w @mezarbakim/web
npm run dev -w @mezarbakim/mobile
npm run typecheck --workspaces --if-present
```

## Supabase

Migration:

```bash
supabase db push
```

Seed:

```bash
supabase db reset
```

Migration şu MVP yüzeylerini kurar:

- `profiles`, provider detayları ve hizmet alanları
- `graves`, `services`, `service_addons`
- `orders`, `order_items`, `order_proofs`
- `payments`, `payouts`, `reviews`
- `notifications`, `push_tokens`
- RLS politikaları ve `proofs`, `kyc-documents` storage bucket'ları

## Şu Anki Durum

Bu başlangıç sürümü, çalıştırılabilir monorepo iskeletini ve ana domain modelini kurar. iyzico checkout, Netgsm OTP, gerçek dosya upload akışı ve admin auth entegrasyonu sonraki implementasyon adımları için bilinçli olarak entegrasyon noktası seviyesinde bırakıldı.
