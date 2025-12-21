# Studia (UAS-MPPL)

Repo ini berisi:
- **Frontend**: React (CRA) di folder root
- **Backend**: Node.js (Express) + Prisma di folder `backend/`
- **Database**: PostgreSQL cloud (Supabase)

## Prasyarat
- Node.js LTS
- Akun Supabase + database sudah dibuat

## Setup environment

### 1) Backend: buat `backend/.env`
Copy dari `backend/.env.example`, lalu isi minimal:
- `DATABASE_URL` (pooler Supabase, port 6543)
- `DIRECT_URL` (direct Supabase, port 5432)
- `JWT_SECRET`

### 2) (Opsional) Frontend: buat `.env`
Copy dari `.env.example` jika ingin ganti base URL API:
- `REACT_APP_API_BASE_URL=http://localhost:4000`

## Inisialisasi database (Prisma)
Di folder `backend/`, jalankan:

```powershell
npx prisma db push
```

## Menjalankan aplikasi

### Opsi A (disarankan): Jalankan backend + frontend sekaligus
Di root project:

```powershell
npm run dev
```

Catatan: kalau port **3000** sudah dipakai, CRA akan menawarkan port lain.

### Opsi B: Jalankan terpisah

Terminal 1 (backend):
```powershell
cd backend
npm run dev
```

Terminal 2 (frontend):
```powershell
npm start
```

## Endpoint backend
- `GET /` info singkat
- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /me` (Bearer token)
- `GET /schedules` (Bearer token)
- `POST /schedules` (Bearer token)
- `PUT /schedules/:id` (Bearer token)
- `DELETE /schedules/:id` (Bearer token)
- `GET /search` (Bearer token)
- `GET /stats/weekly` (Bearer token)
- `POST /sessions` (Bearer token)