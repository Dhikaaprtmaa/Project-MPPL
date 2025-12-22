// backend/seedTips.js
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const tipsData = [
  {
    title: "Teknik Pomodoro",
    content: "Fokus belajar 25 menit, lalu istirahat 5 menit agar otak tetap segar. Lakukan 4 siklus lalu istirahat panjang.",
    category: "Manajemen Waktu"
  },
  {
    title: "Metode Feynman",
    content: "Pahami materi sulit dengan cara mencoba mengajarkannya ke orang lain atau membayangkannya dengan bahasa sederhana.",
    category: "Pemahaman"
  },
  {
    title: "Active Recall",
    content: "Uji ingatanmu secara aktif dengan menutup buku. Jangan hanya membaca ulang materi berkali-kali.",
    category: "Teknik Memori"
  },
  {
    title: "Spaced Repetition",
    content: "Ulangi materi pelajaran secara berkala (hari ini, lusa, seminggu lagi) agar masuk ke long-term memory.",
    category: "Teknik Memori"
  },
  {
    title: "Learning by Doing",
    content: "Teori saja tidak cukup, segera praktikkan materi ke dalam bentuk kode atau latihan soal nyata.",
    category: "Praktik"
  },
  {
    title: "Jaga Konsistensi",
    content: "Lebih baik belajar 30 menit setiap hari daripada belajar 5 jam sekaligus tapi jarang (SKS).",
    category: "Kebiasaan"
  }
];

async function main() {
  console.log('Start seeding tips...');
  
  // Hapus data lama agar tidak duplikat
  await prisma.studyTip.deleteMany();
  console.log('Deleted old tips.');

  // Masukkan data baru
  await prisma.studyTip.createMany({
    data: tipsData,
  });

  console.log('✅ Seeding completed! Created 6 tips.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });