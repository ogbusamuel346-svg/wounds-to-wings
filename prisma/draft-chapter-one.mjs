import nextEnv from "@next/env";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

nextEnv.loadEnvConfig(process.cwd());
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing from the local environment.");

const summary = "Ade recalls the frightening day his father suffered a seizure while they were travelling to celebrate Ade's WAEC results. At the hospital, Ade's memories and conversation with his friend Jerry shift to questions about ambition, fear, failure and how to use one's abilities. When Ade's father joins them, he encourages steady preparation, discipline and making good use of the present. He explains these ideas through the story of Ara and Agbara, who approach a ten-block task differently: Ara works consistently while Agbara delays and tries to rush near the deadline. The chapter closes by emphasizing preparation and readiness for opportunities.";

const questions = [
  { page: 4, difficulty: "EASY", category: "Plot and events", text: "Why was Ade travelling to the zoo with his father and Uncle Deji?", options: { A: "To celebrate Ade's strong WAEC results", B: "To attend Jerry's talent competition", C: "To visit a relative in hospital", D: "To collect a school prize" }, correct: "A", explanation: "Ade describes the outing as his father's way of celebrating his WAEC achievement, which included eight A grades and one B." },
  { page: 4, difficulty: "EASY", category: "Character actions", text: "What did Uncle Deji do when Ade's father began having a seizure while driving?", options: { A: "He took control of the steering and drove them to a hospital", B: "He left the car to find Ade's teacher", C: "He continued driving to the zoo", D: "He called Jerry to take them home" }, correct: "A", explanation: "Uncle Deji grabbed the steering wheel, changed places with Ade's father and drove to the nearest hospital." },
  { page: 4, difficulty: "EASY", category: "Important details", text: "How does Ade describe his WAEC result?", options: { A: "Eight A grades and one B", B: "Seven A grades and two Bs", C: "Nine A grades", D: "Eight B grades and one A" }, correct: "A", explanation: "Ade says he earned eight As out of nine subjects, with the remaining result being a B." },
  { page: 7, difficulty: "MEDIUM", category: "Character and motivation", text: "What was the main source of Jerry's anxiety about the competition?", options: { A: "He felt the other contestants had more experience and he had little time to prepare", B: "He had forgotten where the event would take place", C: "He did not want anyone to attend", D: "He had decided to leave school" }, correct: "A", explanation: "Jerry tells Ade that the other competitors seem more experienced and that there is not much time left for practice." },
  { page: 5, difficulty: "EASY", category: "Character relationships", text: "How did Ade and Jerry first become friends?", options: { A: "Ade paid for a doughnut after Jerry lost his money", B: "They entered the same talent competition", C: "They travelled to the zoo together", D: "Jerry helped Ade prepare for WAEC" }, correct: "A", explanation: "Ade recalls that Jerry's money slipped through a hole in his pocket at the canteen, and Ade paid for the doughnut." },
  { page: 8, difficulty: "MEDIUM", category: "Themes and lessons", text: "According to Ade's father, what is a better measure of success than simply surpassing other people?", options: { A: "How fully a person uses their own potential", B: "How many competitors a person defeats", C: "How quickly a person becomes wealthy", D: "How often a person receives praise" }, correct: "A", explanation: "His father argues that success should be measured by the extent to which someone develops and uses their potential, rather than by comparison alone." },
  { page: 9, difficulty: "MEDIUM", category: "Literary interpretation", text: "Why does Ade's father refer to Pablo Picasso during his discussion with Jerry?", options: { A: "To encourage people to develop their ability in their own field", B: "To show that Jerry should become a painter", C: "To explain how to win a school competition", D: "To argue that talent matters more than effort" }, correct: "A", explanation: "The example supports his advice to focus on one's own abilities, keep improving and avoid being distracted by envy of others." },
  { page: 9, difficulty: "EASY", category: "Plot and events", text: "In the father's task story, how did Ara approach moving the ten blocks?", options: { A: "He moved one block each day", B: "He waited until the final two days", C: "He asked Agbara to move every block", D: "He refused to begin without extra help" }, correct: "A", explanation: "Ara chose a steady plan, carrying one block each day toward the ten-day goal." },
  { page: 10, difficulty: "MEDIUM", category: "Causes and consequences", text: "Why did Agbara fail to finish the original block-moving task before the consultant left?", options: { A: "He delayed, then lost strength while trying to move several blocks late", B: "Ara hid the blocks from him", C: "The consultant changed the destination", D: "He was never told the deadline" }, correct: "A", explanation: "Agbara postponed the work and attempted to carry five blocks near the end; he had to rest, and the consultant left before he completed the task." },
  { page: 8, difficulty: "MEDIUM", category: "Themes and lessons", text: "How does Ade's father describe failure in relation to success?", options: { A: "It can be part of the journey and test a person's determination", B: "It proves that a person has no potential", C: "It is always caused by competition", D: "It makes future effort unnecessary" }, correct: "A", explanation: "His father presents failure as an experience along the path to a goal, one that challenges resilience rather than defining a person's worth." },
  { page: 11, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does the chapter's ending suggest about preparation?", options: { A: "Doing today's work well can leave a person ready for tomorrow's opportunities", B: "It is best to wait until an opportunity appears before preparing", C: "Only the strongest person receives opportunities", D: "Planning is more important than completing tasks" }, correct: "A", explanation: "The father's conclusion links preparation and consistent effort in the present with being ready when a new opportunity arrives." },
  { page: 10, difficulty: "HARD", category: "Causes and consequences", text: "What contrast between Ara and Agbara does the father's example use to explain disciplined work?", options: { A: "Ara's steady progress lets him complete the task on time, while Agbara's delay leaves him rushing", B: "Ara has more blocks than Agbara", C: "Agbara is rewarded first because he is stronger", D: "Ara avoids work until someone offers extra pay" }, correct: "A", explanation: "The story contrasts Ara's regular effort with Agbara's postponement, showing how timing and consistency affect whether a task is completed." },
];

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
try {
  const chapter = await prisma.chapter.findFirst({ where: { chapterNumber: 1, title: "Reality Check", novel: { title: "Wounds to Wings", isActive: true } }, select: { id: true } });
  if (!chapter) throw new Error("Chapter 1 metadata is missing. Run db:seed-book-source first.");
  await prisma.chapter.update({ where: { id: chapter.id }, data: { summary } });
  let created = 0;
  for (const item of questions) {
    const exists = await prisma.question.findFirst({ where: { chapterId: chapter.id, questionText: item.text }, select: { id: true } });
    if (exists) continue;
    const admin = await prisma.user.findFirst({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
    if (!admin) throw new Error("No active administrator is available to own draft questions.");
    await prisma.question.create({ data: {
      chapterId: chapter.id,
      questionText: item.text,
      correctOption: item.correct,
      explanation: item.explanation,
      difficulty: item.difficulty,
      category: item.category,
      sourcePage: item.page,
      status: "DRAFT",
      createdById: admin.id,
      options: { create: Object.entries(item.options).map(([optionLabel, optionText]) => ({ optionLabel, optionText })) },
    } });
    created++;
  }
  console.log(`Chapter 1 source summary saved; ${created} original questions created as drafts (${questions.length} in this batch).`);
} finally {
  await prisma.$disconnect();
}
