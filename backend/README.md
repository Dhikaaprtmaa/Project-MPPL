# Studia Backend (Express + Prisma + Supabase Postgres)

## Setup cepat (Windows)

1) Buat file `.env` di folder `backend/`
- Copy dari `.env.example`
- Isi `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`

2) Install dependencies

- Jalankan `npm install` di folder `backend/`

3) Generate & push schema ke Supabase

- Jalankan `npx prisma generate`
- Jalankan `npx prisma db push`

4) Jalankan server

- `npm run dev`

## Endpoint

- `GET /health`
- `POST /auth/register` `{ email, password, name }`
- `POST /auth/login` `{ email, password }` -> `{ token, user }`
- `GET /me` (Bearer token)
- `GET /schedules` (Bearer token)
- `POST /schedules` (Bearer token)
- `PUT /schedules/:id` (Bearer token)
- `DELETE /schedules/:id` (Bearer token)
