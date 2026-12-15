import nextEnv from "@next/env";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

nextEnv.loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing from the local environment.");

const chapters = [
  { chapterNumber: 1, title: "Reality Check", startPage: 4 },
  { chapterNumber: 2, title: "Fragility", startPage: 12 },
  { chapterNumber: 3, title: "Through the Tides", startPage: 16 },
  { chapterNumber: 4, title: "Reasons and Reality", startPage: 23 },
  { chapterNumber: 5, title: "Through the Milestone", startPage: 31 },
  { chapterNumber: 6, title: "Gratitude", startPage: 37 },
  { chapterNumber: 7, title: "The Verdict", startPage: 41 },
  { chapterNumber: 8, title: "The Written Words", startPage: 45 },
  { chapterNumber: 9, title: "The Four Letters of 'Love'", startPage: 49 },
  { chapterNumber: 10, title: "The Cost of Freedom", startPage: 55 },
  { chapterNumber: 11, title: "Collision", startPage: 61 },
];

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

try {
  const novel = await prisma.novel.findFirst({ where: { title: "Wounds to Wings", author: "Samuel Adekoya" } });
  const source = novel
    ? await prisma.novel.update({ where: { id: novel.id }, data: { isActive: true, description: "JAMB literature study source. Chapter text must be OCR checked and verified before use." } })
    : await prisma.novel.create({ data: { title: "Wounds to Wings", author: "Samuel Adekoya", description: "JAMB literature study source. Chapter text must be OCR checked and verified before use.", isActive: true } });

  const chapterRows = [];
  for (const chapter of chapters) {
    chapterRows.push(await prisma.chapter.upsert({
      where: { novelId_chapterNumber: { novelId: source.id, chapterNumber: chapter.chapterNumber } },
      create: { novelId: source.id, chapterNumber: chapter.chapterNumber, title: chapter.title },
      update: { title: chapter.title },
      select: { id: true, chapterNumber: true },
    }));
  }

  const pageRows = [];
  for (const chapter of chapters) {
    const nextChapter = chapters[chapter.chapterNumber];
    const endPage = nextChapter ? nextChapter.startPage - 1 : 65;
    const chapterId = chapterRows.find((item) => item.chapterNumber === chapter.chapterNumber).id;
    for (let pageNumber = chapter.startPage; pageNumber <= endPage; pageNumber++) {
      pageRows.push({ novelId: source.id, chapterId, pageNumber, ocrStatus: "PENDING" });
    }
  }
  const pages = await prisma.novelPage.createMany({ data: pageRows, skipDuplicates: true });
  console.log(`Source metadata ready: ${chapters.length} chapters; ${pageRows.length} book-page slots; ${pages.count} new OCR-pending pages.`);
} finally {
  await prisma.$disconnect();
}
