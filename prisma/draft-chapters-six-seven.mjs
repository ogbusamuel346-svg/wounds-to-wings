import nextEnv from "@next/env";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

nextEnv.loadEnvConfig(process.cwd());
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing from the local environment.");

const batches = [
  {
    number: 6, title: "Gratitude",
    summary: "After escaping Jerry's house, Ade wakes near a hotel gate and meets the gatekeeper, Mr Nagoma, who hears his story and offers him shelter. Their conversation turns to gratitude, resilience and treating people fairly instead of judging them by appearances. Ade learns that the hotel belongs to Mrs Bunmi, a generous mentor who is in prison awaiting trial after a business partner accused her of murder. Mr Nagoma offers Ade work at the hotel owner's water factory and poultry business. He explains how Mrs Bunmi's mentorship changed his own life and outlook. Ade accepts the chance to work and accompanies Mr Nagoma to court to support Mrs Bunmi.",
    questions: [
      { page: 37, difficulty: "EASY", category: "Plot and events", text: "Where does Ade spend the night after escaping Jerry's house?", options: { A: "Near the gate of a hotel", B: "At Uncle Deji's home", C: "Inside the orphanage", D: "At Mr Fredrick's apartment" }, correct: "A", explanation: "Ade reaches a hotel and hides near its entrance, where he falls asleep before morning." },
      { page: 37, difficulty: "EASY", category: "Character relationships", text: "Who is the first person Ade meets at the hotel the next morning?", options: { A: "The gatekeeper", B: "The hotel owner", C: "Jerry", D: "Mr Fredrick" }, correct: "A", explanation: "The gatekeeper approaches Ade near the gate after seeing him sleep outside." },
      { page: 38, difficulty: "EASY", category: "Important details", text: "What is the gatekeeper's name?", options: { A: "Nagoma Maikasua", B: "Dominic Otche", C: "Gideon Maikasu", D: "Fredrick Nagoma" }, correct: "A", explanation: "The gatekeeper introduces himself as Nagoma, also giving his full name as Nagoma Maikasua." },
      { page: 38, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Mr Nagoma mean when he says people should not be judged by their covers?", options: { A: "A person's appearance may not show their true character", B: "People should never tell their stories", C: "Strangers should not be allowed into hotels", D: "Clothes matter more than actions" }, correct: "A", explanation: "He compares people to books to explain that outward appearance does not necessarily reveal who someone truly is." },
      { page: 38, difficulty: "MEDIUM", category: "Character and emotions", text: "What does Mr Nagoma encourage Ade to do with the painful events he has experienced?", options: { A: "Keep going and let the lessons help him grow", B: "Blame every person involved", C: "Hide the events from everyone forever", D: "Give up on his plans" }, correct: "A", explanation: "Mr Nagoma tells Ade that hardship should not define him and that lessons from painful experiences can help him grow." },
      { page: 39, difficulty: "MEDIUM", category: "Plot and events", text: "Why is Mrs Bunmi in prison when Ade learns about her?", options: { A: "A business partner accused her of murdering their mutual friend", B: "She was convicted of stealing from the hotel", C: "She refused to pay her workers", D: "She was arrested for helping Jerry" }, correct: "A", explanation: "Mr Nagoma says Mrs Bunmi's business deal was nearly successful when one partner died and another accused her of murder; she is awaiting trial." },
      { page: 39, difficulty: "EASY", category: "Character and motivation", text: "What kind of work does Mr Nagoma offer Ade?", options: { A: "Work at a water factory or in the poultry business", B: "Work as a courtroom clerk", C: "Work as a hotel lawyer", D: "Work with Jerry's associates" }, correct: "A", explanation: "Mr Nagoma says Ade can work at his water factory or learn about the poultry business." },
      { page: 40, difficulty: "MEDIUM", category: "Character relationships", text: "Who does Mr Nagoma credit with changing his outlook and helping him grow?", options: { A: "Mrs Bunmi", B: "Mrs Deji", C: "Simi", D: "The judge" }, correct: "A", explanation: "He describes Mrs Bunmi as his mentor and says her example and advice changed his mindset." },
      { page: 40, difficulty: "MEDIUM", category: "Themes and lessons", text: "Why does Mr Nagoma say he took over some of the gatekeeper's duties?", options: { A: "The hotel faced threats while Mrs Bunmi's trial was ongoing", B: "The hotel had closed permanently", C: "He wanted to avoid working at the factory", D: "The gatekeeper had joined Jerry" }, correct: "A", explanation: "Mr Nagoma explains that the hotel was experiencing threats during the ongoing trial, so he took over the gatekeeper's role." },
      { page: 40, difficulty: "EASY", category: "Plot and events", text: "What does Ade ask to do after hearing that Mrs Bunmi will appear in court?", options: { A: "Go with Mr Nagoma to court", B: "Return to the orphanage", C: "Call Uncle Deji", D: "Leave the hotel immediately" }, correct: "A", explanation: "Ade asks if he can accompany Mr Nagoma when Mrs Bunmi appears before the court." },
    ],
  },
  {
    number: 7, title: "The Verdict",
    summary: "Ade and Mr Nagoma attend Mrs Bunmi's trial, where she is accused of poisoning and murdering a business partner, Clara. Prosecutor Tony Otche questions Mrs Bunmi about a replaced drink, while the defence explains that she avoids alcohol and changed the drink to keep accurate hotel sales records. A room-service worker, Zani, is called to testify, and Ade recognizes her as the woman connected to the suspicious events he overheard. Ade tells Mr Nagoma that Dominic is the killer and reveals that he overheard a conversation at the hotel. Although a voice recording on Ade's phone captures the conversation, Mr Nagoma worries it may not be admissible. When the judge asks whether anyone can speak for Mrs Bunmi, Ade takes the stand and presents the recording. The evidence shifts the courtroom, and the judge delivers a verdict in Mrs Bunmi's favour.",
    questions: [
      { page: 41, difficulty: "EASY", category: "Plot and events", text: "What charge is brought against Mrs Bunmi at the start of the trial?", options: { A: "Poisoning and murdering her business partner", B: "Stealing money from the hotel", C: "Assaulting a room-service worker", D: "Hiring an unlicensed gatekeeper" }, correct: "A", explanation: "The prosecution says Mrs Bunmi is accused of poisoning and murdering their mutual friend during a meeting." },
      { page: 41, difficulty: "EASY", category: "Character identification", text: "Who is the complainant in Mrs Bunmi's trial?", options: { A: "Dominic", B: "Mr Nagoma", C: "Ade", D: "Tony Otche" }, correct: "A", explanation: "The prosecution identifies Dominic as the complainant who reported the incident to the police." },
      { page: 41, difficulty: "MEDIUM", category: "Important details", text: "Why does Mrs Bunmi's lawyer say she had the drink replaced?", options: { A: "She does not drink alcohol and wanted accurate hotel sales records", B: "She thought the waiter had poisoned it", C: "The drink was too expensive", D: "She wanted Dominic to drink it" }, correct: "A", explanation: "The defence says the drink was alcohol and Mrs Bunmi changed it because she does not drink and was sponsoring the meeting herself." },
      { page: 42, difficulty: "EASY", category: "Character identification", text: "Which hotel worker is called to testify about the event?", options: { A: "Zani", B: "Simi", C: "Margret", D: "Amaka" }, correct: "A", explanation: "The prosecutor calls Miss Zani, a room-service worker who was present at the meeting." },
      { page: 42, difficulty: "MEDIUM", category: "Plot and events", text: "Why does Ade recognize Zani when she enters the courtroom?", options: { A: "He had seen her connected to the suspicious conversation outside the hotel", B: "She had worked with him at Mrs Deji's shop", C: "She had trained him in graphic design", D: "She was his cousin's schoolmate" }, correct: "A", explanation: "Ade remembers Zani from the night he overheard Dominic and another man talking near the hotel." },
      { page: 43, difficulty: "MEDIUM", category: "Causes and consequences", text: "Why does Mr Nagoma initially hesitate to use Ade's recording in court?", options: { A: "He worries the unclear recording could expose them to a defamation claim", B: "The phone has no saved recordings", C: "He believes Dominic is innocent", D: "The judge has banned all audio evidence" }, correct: "A", explanation: "Mr Nagoma says the recording is not clear and worries that using it could lead to a suit for calumny." },
      { page: 43, difficulty: "MEDIUM", category: "Plot and events", text: "What does Mr Nagoma find when he listens through Ade's saved recordings?", options: { A: "A muffled recording of the conversation Ade overheard", B: "A message from Mrs Bunmi", C: "A call from Uncle Deji", D: "A recording of Jerry's competition" }, correct: "A", explanation: "While checking Ade's saved voice records, Mr Nagoma finds the muffled audio of the conversation." },
      { page: 44, difficulty: "MEDIUM", category: "Character and motivation", text: "Why does Ade decide to speak in court even though he is uncertain?", options: { A: "He wants to help Mrs Bunmi and prevent his conscience from accusing him of doing nothing", B: "He wants to accuse Mr Nagoma", C: "He expects the judge to hire him", D: "He wants to embarrass Zani" }, correct: "A", explanation: "Ade thinks the guilt of making no attempt would be worse than the consequences of trying to help." },
      { page: 44, difficulty: "MEDIUM", category: "Plot and events", text: "What evidence does Ade present to the court?", options: { A: "A voice recording of the conversation he overheard", B: "A written confession from Dominic", C: "A letter from the hotel owner", D: "A photograph taken by Jerry" }, correct: "A", explanation: "Ade describes the event and presents the saved voice recording with the bailiff's audio equipment." },
      { page: 44, difficulty: "EASY", category: "Plot and events", text: "What happens at the end of the chapter?", options: { A: "The judge delivers a verdict and Mrs Bunmi's side celebrates a victory", B: "The trial is cancelled before evidence is heard", C: "Ade is arrested by the police", D: "Dominic becomes the hotel owner" }, correct: "A", explanation: "After the recording is presented, the judge delivers her verdict and the chapter ends with the group celebrating a victory." },
    ],
  },
];

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
try {
  const admin = await prisma.user.findFirst({ where: { role: "ADMIN", isActive: true }, select: { id: true } });
  if (!admin) throw new Error("No active administrator is available to own draft questions.");
  for (const batch of batches) {
    const chapter = await prisma.chapter.findFirst({ where: { chapterNumber: batch.number, title: batch.title, novel: { title: "Wounds to Wings", isActive: true } }, select: { id: true } });
    if (!chapter) throw new Error(`Chapter ${batch.number} metadata is missing. Run db:seed-book-source first.`);
    await prisma.chapter.update({ where: { id: chapter.id }, data: { summary: batch.summary } });
    let created = 0;
    for (const item of batch.questions) {
      const exists = await prisma.question.findFirst({ where: { chapterId: chapter.id, questionText: item.text }, select: { id: true } });
      if (exists) continue;
      await prisma.question.create({ data: {
        chapterId: chapter.id, questionText: item.text, correctOption: item.correct, explanation: item.explanation,
        difficulty: item.difficulty, category: item.category, sourcePage: item.page, status: "DRAFT", createdById: admin.id,
        options: { create: Object.entries(item.options).map(([optionLabel, optionText]) => ({ optionLabel, optionText })) },
      } });
      created++;
    }
    console.log(`Chapter ${batch.number}: summary saved; ${created} draft questions created (${batch.questions.length} in batch).`);
  }
} finally { await prisma.$disconnect(); }
