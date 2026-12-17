import nextEnv from "@next/env";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

nextEnv.loadEnvConfig(process.cwd());
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing from the local environment.");
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

const batches = [
  {
    number: 10, title: "The Cost of Freedom",
    summary: "Ade visits inmates with Mrs Bunmi, Mr Nagoma and Simi. A prisoner named Jimmy, convicted of cocaine trafficking, recognizes Ade as a doctor and confides that he wants to stop using cocaine but keeps returning to it. Ade explains that trying only to suppress a habit can leave the underlying thoughts unchanged; he advises Jimmy to replace the unwanted habit with a constructive one, such as exercise, practise positive self-talk, build discipline, and seek supportive people. Ade then encounters Jerry, whose gang members have died and who is awaiting trial with serious injuries. Jerry regrets ignoring Ade's earlier advice and confesses that greed destroyed his potential. Their painful meeting reminds Ade of the human lives and unrealized possibilities behind prison walls.",
    questions: [
      { page: 55, difficulty: "EASY", category: "Plot and events", text: "Who guides Ade and his family through the prison visit?", options: { A: "Officer Duke", B: "Officer Otche", C: "Mr Fredrick", D: "Barrister Jide" }, correct: "A", explanation: "Officer Duke explains the visiting rules and accompanies the group through the prison sections." },
      { page: 55, difficulty: "EASY", category: "Important details", text: "Why does Officer Duke ask visitors to remove tins and cans from their gifts?", options: { A: "Inmates might use them as weapons", B: "The prison does not allow food", C: "The gifts are too heavy to carry", D: "The items could damage the metal detector" }, correct: "A", explanation: "The officer says inmates could use tins or cans to injure one another." },
      { page: 56, difficulty: "EASY", category: "Character identification", text: "What artwork has Jimmy made for the cell room?", options: { A: "A design called 'Home Away from Home'", B: "A portrait of Officer Duke", C: "A drawing of a hospital", D: "A map of the prison" }, correct: "A", explanation: "The artwork contains the words 'Home Away from Home' and an image of a padlock and key." },
      { page: 56, difficulty: "MEDIUM", category: "Important details", text: "What led to Jimmy's imprisonment?", options: { A: "Cocaine possession with intent to distribute", B: "Robbery at the hotel", C: "The death of Clara", D: "Stealing prison gift items" }, correct: "A", explanation: "Officer Duke says Jimmy was convicted of drug trafficking, specifically cocaine possession with intent to distribute." },
      { page: 56, difficulty: "MEDIUM", category: "Character and motivation", text: "What does Jimmy admit about his attempts to stop using cocaine?", options: { A: "He keeps returning to it after trying to stop", B: "He has never tried to change", C: "He only uses it when he exercises", D: "He has already started a business" }, correct: "A", explanation: "Jimmy tells Ade that he has tried to change several times but falls back into the habit." },
      { page: 57, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Ade advise Jimmy to do instead of fighting the habit directly?", options: { A: "Replace it with a positive habit", B: "Pretend it never happened", C: "Move to another city without a plan", D: "Avoid every conversation about change" }, correct: "A", explanation: "Ade says habits are changed by replacing an unwanted habit with a constructive one." },
      { page: 58, difficulty: "MEDIUM", category: "Important details", text: "Which positive habit does Ade suggest as an alternative to cocaine use?", options: { A: "Regular exercise", B: "Buying expensive clothes", C: "Staying awake all night", D: "Keeping every thought secret" }, correct: "A", explanation: "Ade uses exercise as an example of a new practice that can provide a healthier reward." },
      { page: 58, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Ade recommend Jimmy do with negative thoughts about cocaine?", options: { A: "Write them down and replace them with positive statements", B: "Repeat them aloud every morning", C: "Keep them to himself without examining them", D: "Ask others to repeat them for him" }, correct: "A", explanation: "Ade recommends recording negative thoughts, replacing them with positive goals, and reviewing the new statements." },
      { page: 59, difficulty: "MEDIUM", category: "Plot and events", text: "Who does Ade recognize in the high-risk wing?", options: { A: "Jerry", B: "David", C: "Dominic", D: "Jimmy" }, correct: "A", explanation: "The injured inmate turns toward Ade and identifies him as Jerry, his old friend." },
      { page: 59, difficulty: "HARD", category: "Themes and lessons", text: "What does Ade imagine is being held behind the prison bars besides the inmates themselves?", options: { A: "Unrealized dreams and future creative work", B: "The visitors' belongings", C: "The prison officers' ambitions", D: "Evidence from Mrs Bunmi's trial" }, correct: "A", explanation: "Ade reflects on books, songs and films that might never be created because their potential creators are imprisoned." },
    ],
  },
  {
    number: 11, title: "Collision",
    summary: "Simi tells Ade that her mother, Mrs Deji, lost her sight after complications from surgery for endophthalmitis, and that delayed treatment left her with retinal detachment in both eyes. Ade examines Mrs Deji and organizes a team of specialists for a difficult operation, despite uncertainty about restoring her vision. The procedure reattaches the retina; Mrs Deji initially shows no light perception, then begins to see, first blurrily and gradually more clearly. When she recognizes Ade, she regrets the way she treated him in the past. Ade responds with compassion and gratitude for the lessons he learned. The surgery also brings Uncle Deji and Ade back into an embrace, and the novel closes with a message from Jimmy saying he has maintained new habits and found renewed purpose.",
    questions: [
      { page: 61, difficulty: "EASY", category: "Plot and events", text: "What condition has caused Mrs Deji to lose her sight?", options: { A: "Retinal detachment in both eyes", B: "A broken leg", C: "Cataracts in one eye", D: "A hearing condition" }, correct: "A", explanation: "Ade's examination reveals complete retinal detachment in both eyes after complications from the earlier surgery." },
      { page: 61, difficulty: "MEDIUM", category: "Causes and consequences", text: "Why had Mrs Deji's eye condition become more difficult to treat?", options: { A: "The family could not afford a second surgery promptly", B: "She refused to visit any hospital", C: "She had moved to another country", D: "Ade had left medicine" }, correct: "A", explanation: "Simi explains that they could not afford the fee for another operation, and the delay reduced the chance of recovery." },
      { page: 61, difficulty: "MEDIUM", category: "Important details", text: "What test does Ade use to examine Mrs Deji's eyes?", options: { A: "A B-scan ultrasound", B: "A hearing test", C: "A blood pressure test", D: "A dental X-ray" }, correct: "A", explanation: "Ade says that he conducted a B-scan ultrasound, which showed complete retinal detachment." },
      { page: 61, difficulty: "MEDIUM", category: "Character and motivation", text: "Why does Ade say he became an ophthalmologist?", options: { A: "He wants to look for possibilities where others see impossibilities", B: "He wanted to avoid working with a team", C: "He hoped to leave his family behind", D: "He wanted to manage a drink business" }, correct: "A", explanation: "Ade explains that one reason for choosing ophthalmology was to seek possibilities where others see impossibilities." },
      { page: 62, difficulty: "EASY", category: "Character relationships", text: "How does Ade respond when Simi asks him to help her mother?", options: { A: "He embraces her and says Mrs Deji is also his mother", B: "He tells her to return to the prison", C: "He refuses to examine Mrs Deji", D: "He asks her to find Uncle Deji first" }, correct: "A", explanation: "Ade tells Simi that her mother is his mother too, reflecting their renewed family bond." },
      { page: 62, difficulty: "MEDIUM", category: "Important details", text: "What chance of vision restoration does Ade initially present to the surgical team?", options: { A: "30 percent", B: "10 percent", C: "60 percent", D: "100 percent" }, correct: "A", explanation: "Ade outlines the proposed strategy and tells the team they are looking at a 30 percent chance of restoring vision." },
      { page: 62, difficulty: "MEDIUM", category: "Plot and events", text: "What is the immediate result of the operation on Mrs Deji's retina?", options: { A: "The retina is successfully reattached", B: "The operation is cancelled", C: "She immediately leaves the hospital", D: "Her other family members undergo surgery" }, correct: "A", explanation: "The surgical team completes the procedure and successfully reattaches the retina." },
      { page: 63, difficulty: "MEDIUM", category: "Plot and events", text: "What sign first gives the family hope that Mrs Deji's sight is returning?", options: { A: "She says she can see blurry", B: "She immediately reads a book", C: "She walks home alone", D: "She recognizes everyone before waking" }, correct: "A", explanation: "After the operation, Simi reports that her mother says she can see, though her vision is blurry." },
      { page: 64, difficulty: "EASY", category: "Character and motivation", text: "What does Mrs Deji tell Ade when she recognizes him?", options: { A: "She is sorry for the pain she caused him", B: "She wants him to leave the hospital", C: "She never knew who he was", D: "She wants to return to prison" }, correct: "A", explanation: "Mrs Deji apologizes and says that she caused Ade pain." },
      { page: 64, difficulty: "MEDIUM", category: "Themes and lessons", text: "How does Ade interpret the hardships Mrs Deji caused him?", options: { A: "As experiences that contributed to his growth", B: "As a reason to reject his family forever", C: "As proof that forgiveness is impossible", D: "As a way to become wealthy quickly" }, correct: "A", explanation: "Ade thanks her and says the painful experiences contributed to his growth." },
      { page: 64, difficulty: "MEDIUM", category: "Plot and events", text: "How does the novel end for Jimmy?", options: { A: "He writes that he has kept up new habits and found renewed purpose", B: "He escapes from prison", C: "He returns to the hotel to work for Jerry", D: "He refuses to continue exercising" }, correct: "A", explanation: "Ade receives Jimmy's message saying he has remained consistent in building new habits and feels renewed purpose." },
    ],
  },
];

try {
  const admin = await prisma.user.findFirst({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
  if (!admin) throw new Error("No active administrator is available to own draft questions.");
  let sourceNovelId;
  for (const batch of batches) {
    const chapter = await prisma.chapter.findFirst({ where: { chapterNumber: batch.number, title: batch.title, novel: { title: "Wounds to Wings", isActive: true } }, select: { id: true } });
    if (!chapter) throw new Error(`Chapter ${batch.number} metadata is missing or has changed.`);
    sourceNovelId ??= (await prisma.chapter.findUnique({ where: { id: chapter.id }, select: { novelId: true } })).novelId;
    let created = 0;
    for (const question of batch.questions) {
      const exists = await prisma.question.findFirst({ where: { chapterId: chapter.id, questionText: question.text }, select: { id: true } });
      if (exists) continue;
      await prisma.question.create({ data: {
        chapterId: chapter.id, questionText: question.text, correctOption: question.correct, explanation: question.explanation,
        difficulty: question.difficulty, category: question.category, sourcePage: question.page, status: "DRAFT", createdById: admin.id,
        options: { create: Object.entries(question.options).map(([optionLabel, optionText]) => ({ optionLabel, optionText })) },
      } });
      created++;
    }
    console.log(`Chapter ${batch.number}: summary saved; ${created} draft questions created (${batch.questions.length} in batch).`);
  }
  if (sourceNovelId) {
    const pageRows = [];
    for (const [index, batch] of batches.entries()) {
      const chapter = await prisma.chapter.findFirst({ where: { novelId: sourceNovelId, chapterNumber: batch.number }, select: { id: true } });
      const endPage = batches[index + 1] ? batches[index + 1].questions[0].page - 1 : 65;
      for (let pageNumber = batch.questions[0].page; pageNumber <= endPage; pageNumber++) pageRows.push({ novelId: sourceNovelId, chapterId: chapter.id, pageNumber, ocrStatus: "PENDING" });
    }
    await prisma.novelPage.createMany({ data: pageRows, skipDuplicates: true });
    for (const batch of batches) {
      const chapter = await prisma.chapter.findFirst({ where: { novelId: sourceNovelId, chapterNumber: batch.number }, select: { id: true } });
      await prisma.chapter.update({ where: { id: chapter.id }, data: { summary: batch.summary } });
    }
  }
} finally {
  await prisma.$disconnect();
}
