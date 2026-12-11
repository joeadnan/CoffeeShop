# Kopi Radius — Mobile-First Smart QR Ordering (OOP Architecture)

Aplikasi pemesanan coffee shop berbasis QR Code dengan validasi radius GPS pelanggan, manajemen menu, antrean barista realtime, dan pembayaran dinamis QRIS Midtrans.

## Arsitektur Project (Clean OOP & Layered)

```text
src/
├── core/
│   ├── config/AppConfig.ts        # Singleton konfigurasi & environment variables
│   ├── errors/AppError.ts         # Hierarki custom domain error (Validation, Location, Repository)
│   └── router/AppRouter.ts        # Abstraksi navigasi SPA tanpa full page reload
├── models/
│   ├── Product.ts                 # Domain entity & business logic produk
│   ├── Cart.ts                    # Immutable Cart & CartItem entity
│   └── Order.ts                   # Domain entity status order & workflow barista
├── services/
│   ├── SupabaseClientProvider.ts  # Singleton database client
│   ├── LocationService.ts         # Perhitungan jarak Haversine & validasi radius GPS
│   ├── ProductRepository.ts       # Data access layer produk & Supabase Storage upload
│   ├── OrderRepository.ts         # Data access & realtime subscription pesanan
│   ├── PaymentService.ts          # Integrasi Edge Function Midtrans QRIS
│   └── AuthService.ts             # Manajemen sesi PIN Barista/Admin
├── hooks/
│   └── useToast.ts                # Notifikasi non-blocking pengganti alert()
├── components/                    # Komponen UI modular mobile-first
└── pages/                         # Halaman aplikasi yang tipis & fokus pada tampilan
```

## Setup & Menjalankan

```bash
cp .env.example .env
npm install
npm run dev
```
