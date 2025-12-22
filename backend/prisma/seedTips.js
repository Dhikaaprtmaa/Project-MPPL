// backend/prisma/seedTips.js
// Seed the StudyTip table with the 6 tips used in the UI.
// Usage (PowerShell):
//   cd backend; node prisma/seedTips.js
// Ensure DATABASE_URL is configured and schema is migrated/pushed.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tips = [
  {
    title: 'Teknik Pomodoro',
    content:
      'Fokus belajar 25 menit, lalu istirahat 5 menit agar otak tetap segar. Lakukan 4 siklus lalu istirahat panjang.',
    category: 'Manajemen Waktu',
  },
  {
    title: 'Metode Feynman',
    content:
      'Pahami materi sulit dengan cara mencoba mengajarkannya ke orang lain atau membayangkannya dengan bahasa sederhana.',
    category: 'Pemahaman',
  },
  {
    title: 'Active Recall',
    content:
      'Uji ingatanmu secara aktif dengan menutup buku. Jangan hanya membaca ulang materi berkali-kali.',
    category: 'Teknik Memori',
  },
  {
    title: 'Spaced Repetition',
    content:
      'Ulangi materi pelajaran secara berkala (hari ini, lusa, seminggu lagi) agar masuk ke long-term memory.',
    category: 'Teknik Memori',
  },
  {
    title: 'Learning by Doing',
    content:
      'Teori saja tidak cukup, segera praktikkan materi ke dalam bentuk kode atau latihan soal nyata.',
    category: 'Praktik',
  },
  {
    title: 'Jaga Konsistensi',
    content:
      'Lebih baik belajar 30 menit setiap hari daripada belajar 5 jam sekaligus tapi jarang (SKS).',
    category: 'Kebiasaan',
  },
];

async function main() {
  // createMany is the simplest. If you re-run seeding, it will duplicate rows.
  // To make it idempotent we'd need a unique constraint (e.g. title unique).
  // For now we do a quick "remove then insert" to keep it clean.
  await prisma.studyTip.deleteMany({});

  await prisma.studyTip.createMany({
    data: tips,
  });

  const count = await prisma.studyTip.count();
  console.log(`✅ Seeded StudyTip: ${count} rows`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
