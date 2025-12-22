// backend/prisma/seedTipsDetailed.js
// Seed StudyTip with rich, multiline content (with \n) and icons.
// Usage (PowerShell):
//   cd backend; node prisma/seedTipsDetailed.js
// Ensure you've run: npx prisma db push (or migrate) after adding StudyTip.icon

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tips = [
  {
    title: 'Teknik Pomodoro',
    icon: '🍅',
    category: 'Manajemen Waktu',
    content:
      "Teknik Pomodoro membantu kamu fokus dengan membagi waktu belajar ke dalam blok singkat yang konsisten. Cocok untuk menghindari burnout dan menjaga energi.\n\nLangkah praktis:\n• Tentukan target belajar yang jelas (misal: selesaikan 10 soal).\n• Set timer 25 menit untuk fokus penuh (tanpa distraksi).\n• Istirahat 5 menit: minum, peregangan, jalan sebentar.\n• Ulangi 3-4 siklus, lalu ambil istirahat lebih panjang 15-30 menit.\n\nContoh:\n25 menit belajar Algoritma -> 5 menit istirahat -> 25 menit latihan soal.",
  },
  {
    title: 'Metode Feynman',
    icon: '🧠',
    category: 'Pemahaman',
    content:
      "Cara terbaik memahami materi sulit adalah dengan menyederhanakannya. Jika kamu tidak bisa menjelaskannya dengan sederhana, berarti kamu belum memahaminya.\n\nLangkah praktis:\n• Pilih satu konsep yang ingin dipelajari.\n• Jelaskan konsep tersebut seolah kamu mengajar anak 5 tahun.\n• Identifikasi bagian mana yang macet atau sulit dijelaskan.\n• Pelajari ulang bagian tersebut di buku sumber.\n• Sederhanakan lagi bahasanya hingga benar-benar clear.",
  },
  {
    title: 'Active Recall',
    icon: '🔄',
    category: 'Teknik Memori',
    content:
      "Jangan hanya membaca ulang (passive review)! Uji ingatanmu secara aktif untuk memperkuat jalur saraf di otak.\n\nLangkah praktis:\n• Baca materi satu bab/sub-bab.\n• Tutup buku catatanmu.\n• Coba tuliskan atau ucapkan kembali semua yang kamu ingat tanpa mengintip.\n• Buka buku dan cek mana yang terlewat.\n• Ulangi proses ini untuk bagian yang lupa.",
  },
  {
    title: 'Spaced Repetition',
    icon: '📅',
    category: 'Teknik Memori',
    content:
      "Lawan kurva kelupaan (forgetting curve) dengan mengulang materi di interval waktu yang spesifik.\n\nJadwal Pengulangan:\n• Review 1: Segera setelah belajar (1 jam).\n• Review 2: Besoknya (24 jam).\n• Review 3: 3 hari kemudian.\n• Review 4: Seminggu kemudian.\n• Review 5: Sebulan kemudian.\n\nTips: Gunakan aplikasi Flashcard seperti Anki untuk otomatisasi.",
  },
  {
    title: 'Learning by Doing',
    icon: '💻',
    category: 'Praktik',
    content:
      "Teori saja tidak akan nempel. Otak belajar paling efektif saat harus memecahkan masalah nyata.\n\nCara menerapkan:\n• Coding: Jangan cuma nonton tutorial, tapi ketik ulang dan modifikasi kodenya.\n• Matematika: Kerjakan soal latihan variatif, jangan cuma hafal rumus.\n• Bahasa: Langsung praktek ngobrol atau nulis diary, jangan cuma hafal grammar.",
  },
  {
    title: 'Jaga Konsistensi',
    icon: '⏳',
    category: 'Kebiasaan',
    content:
      "Konsistensi mengalahkan intensitas. Lebih baik belajar 30 menit setiap hari daripada sistem kebut semalam (SKS).\n\nTips Membangun Kebiasaan:\n• Atomic Habits: Mulai dari 2 menit dulu (misal: buka buku aja).\n• Jadwal Tetap: Belajar di jam yang sama setiap hari.\n• Jangan Putus Rantai: Gunakan habit tracker untuk memantau progressmu.",
  },
];

async function main() {
  await prisma.studyTip.deleteMany({});
  await prisma.studyTip.createMany({ data: tips });

  const count = await prisma.studyTip.count();
  console.log(`✅ Seeded StudyTip (detailed): ${count} rows`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
