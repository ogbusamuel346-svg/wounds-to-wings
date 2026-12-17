import nextEnv from "@next/env";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

nextEnv.loadEnvConfig(process.cwd());
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing from the local environment.");

const batches = [
  {
    number: 8, title: "The Written Words",
    summary: "After Mrs Bunmi's acquittal, she gathers the people who supported her and speaks about what detention taught her about freedom, gratitude and genuine care. The group recounts the events surrounding Clara's death and the false accusation. Mr Nagoma and Barrister Jide reflect on Ade's courage in sharing what he overheard and presenting his recording, emphasizing that speaking against corruption can protect others. Mrs Bunmi asks Ade to share his story; his account of bereavement, hardship and persistence moves the group. She offers to adopt him, and the family begins the process. With her support, Ade resumes his education, studies medicine, becomes an ophthalmologist and eventually builds a hospital.",
    questions: [
      { page: 45, difficulty: "EASY", category: "Plot and events", text: "Why does Mrs Bunmi host a meeting at her home after the trial?", options: { A: "To thank the people who stood by her during detention and trial", B: "To announce that she is leaving the hotel", C: "To introduce a new business partner", D: "To ask Ade to return to Uncle Deji's house" }, correct: "A", explanation: "Mrs Bunmi invites Mr Nagoma, Barrister Jide, Ade and hotel staff who supported her through the trial." },
      { page: 45, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Mrs Bunmi say she learned to value most during detention?", options: { A: "Her liberty and the people who love her for who she is", B: "Her position as chairperson", C: "The hotel conference hall", D: "Her business contract" }, correct: "A", explanation: "She says detention taught her the value of freedom and helped her recognize genuine love." },
      { page: 45, difficulty: "EASY", category: "Important details", text: "What is the name of the friend whose death led to Mrs Bunmi's trial?", options: { A: "Miss Clara", B: "Miss Zani", C: "Miss Simi", D: "Miss Amaka" }, correct: "A", explanation: "The group explains that Mrs Bunmi, Clara and Dominic were friends and business partners, and Clara died after the meeting." },
      { page: 45, difficulty: "MEDIUM", category: "Causes and consequences", text: "Why had Mrs Bunmi ordered chilled drinks for the meeting?", options: { A: "She could not refrigerate the celebration wine she had brought", B: "Dominic refused to attend", C: "Clara requested a different hotel", D: "The hotel had run out of water" }, correct: "A", explanation: "Mrs Bunmi had brought wine but could not refrigerate it, so she ordered chilled drinks and intended to replace them later." },
      { page: 46, difficulty: "MEDIUM", category: "Character relationships", text: "How does Mrs Bunmi describe Ade's role in helping her?", options: { A: "He helped save her life and restore her reputation", B: "He arranged her business contract", C: "He served as her lawyer", D: "He managed her hotel during the trial" }, correct: "A", explanation: "Mrs Bunmi thanks Ade for speaking up and presenting the evidence, saying he helped save her life and reputation." },
      { page: 46, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Barrister Jide say people should do when they see corruption or wrongdoing?", options: { A: "Speak up and correct bad conduct instead of remaining silent", B: "Ignore it unless it affects their family", C: "Wait for someone else to take responsibility", D: "Protect the person responsible from criticism" }, correct: "A", explanation: "Barrister Jide says silence permits corruption to continue and urges people to correct wrongdoing fairly." },
      { page: 47, difficulty: "MEDIUM", category: "Character and motivation", text: "Why does Ade initially find it difficult to tell the group his story?", options: { A: "It includes painful experiences and complicated relationships", B: "He cannot remember his own name", C: "He believes Mrs Bunmi will not listen", D: "He has never met Mr Nagoma" }, correct: "A", explanation: "Ade worries about revisiting his father's death, Jerry's threat and the fragile relationship with Uncle Deji." },
      { page: 47, difficulty: "EASY", category: "Plot and events", text: "What does Mrs Bunmi offer Ade after hearing his story?", options: { A: "To adopt him as her son", B: "To make him a hotel manager", C: "To send him abroad immediately", D: "To appoint him as her lawyer" }, correct: "A", explanation: "Mrs Bunmi tells Ade she would love to adopt him, and he accepts her offer." },
      { page: 48, difficulty: "MEDIUM", category: "Plot and events", text: "What does Ade go on to study after Mrs Bunmi helps him resume his education?", options: { A: "Medicine and surgery", B: "Law and business", C: "Graphic design", D: "Hotel management" }, correct: "A", explanation: "The chapter says Ade is admitted to study medicine and surgery and later becomes an ophthalmologist." },
      { page: 48, difficulty: "HARD", category: "Plot and events", text: "What major achievement follows Ade's work as an ophthalmologist?", options: { A: "He founds a private hospital that later joins a larger healthcare group", B: "He becomes the chairperson of De-Classic Group", C: "He buys the hotel from Mrs Bunmi", D: "He becomes a judge" }, correct: "A", explanation: "After gaining work experience, Ade establishes a private hospital that later becomes part of a larger healthcare group." },
    ],
  },
  {
    number: 9, title: "The Four Letters of 'Love'",
    summary: "Ade, his adoptive mother Mrs Bunmi and Mr Nagoma visit a prison as part of the mission of Ade's newly completed hospital, which serves people with visual impairments. On the drive, Mrs Bunmi and Mr Nagoma discuss marriage, preparation, character and the difference between love as a feeling and love as a deliberate practice. Ade recalls a brief teenage relationship that ended after his mentor advised him to focus on his goals and be honest. The conversation turns to how friends, family and the wider environment shape young people's behaviour. The chapter closes with Ade recognizing a young street vendor as Simi, his cousin, whom he has not seen since leaving Uncle Deji's home.",
    questions: [
      { page: 49, difficulty: "EASY", category: "Plot and events", text: "Where are Ade, Mrs Bunmi and Mr Nagoma travelling at the beginning of the chapter?", options: { A: "To visit prisoners", B: "To visit Uncle Deji", C: "To attend a wedding", D: "To open a new shop" }, correct: "A", explanation: "The group prepares for a prison visit to show care and human connection to inmates." },
      { page: 49, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Mrs Bunmi say is the value behind a gift?", options: { A: "The intention and care of the person giving it", B: "The price paid for it", C: "The age of the recipient", D: "The number of people who see it" }, correct: "A", explanation: "She says the mind and intention behind a gift matter more than the gift itself." },
      { page: 50, difficulty: "MEDIUM", category: "Themes and lessons", text: "Why does Mrs Bunmi encourage young people to prepare for marriage while single?", options: { A: "Preparation can help them choose wisely and build a good home", B: "Marriage is the only way to become successful", C: "Single people should avoid pursuing other goals", D: "It guarantees that a marriage will have no challenges" }, correct: "A", explanation: "She says the single years can be used to prepare, and that choosing poorly without preparation can damage a person's peace." },
      { page: 50, difficulty: "HARD", category: "Literary interpretation", text: "In the fruit and water analogy, what do the water and fruit represent?", options: { A: "Water represents love, while fruit represents other essential qualities", B: "Water represents money, while fruit represents marriage", C: "Water represents beauty, while fruit represents age", D: "Water represents emotion, while fruit represents family" }, correct: "A", explanation: "Mr Nagoma explains that love is like water, while the fruit represents other necessary qualities in a relationship." },
      { page: 51, difficulty: "MEDIUM", category: "Themes and lessons", text: "According to the conversation, how is love different from a passing emotion?", options: { A: "Love should be chosen and practised, not treated only as a feeling", B: "Love depends only on physical attraction", C: "Love means marrying every neighbour", D: "Love can change another person's character without effort" }, correct: "A", explanation: "The discussion says emotions may fade, while love is something people choose and practise through their actions." },
      { page: 52, difficulty: "EASY", category: "Plot and events", text: "What does Ade reveal about his teenage relationship?", options: { A: "He had a girlfriend briefly and ended it after his mentor advised him", B: "He married his classmate before his exams", C: "He never had any friends at school", D: "He was engaged to Simi" }, correct: "A", explanation: "Ade recalls a short relationship after exams that ended when he followed his mentor's advice to stop it." },
      { page: 52, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Mrs Bunmi mean by calling the influence on young people environmental?", options: { A: "People around us, beyond just our friends, can shape our actions", B: "Only weather affects a person's decisions", C: "Young people cannot choose their behaviour", D: "Schools have no effect on anyone" }, correct: "A", explanation: "She broadens the idea beyond friends to include the people and conditions surrounding a person." },
      { page: 53, difficulty: "MEDIUM", category: "Themes and lessons", text: "What advice about temptation does Ade remember from his father?", options: { A: "Do not let temptation defeat you; let challenges strengthen you", B: "Avoid every difficult path", C: "Follow whatever friends suggest", D: "Wait until adulthood to make decisions" }, correct: "A", explanation: "Ade recalls his father's advice to be strengthened by temptations rather than brought down by them." },
      { page: 54, difficulty: "EASY", category: "Character identification", text: "Who is the young woman Ade recognizes while she is selling drinks by the road?", options: { A: "Simi", B: "Zani", C: "Amaka", D: "Mrs Deji" }, correct: "A", explanation: "The vendor recognizes Ade as Brother Ade and reveals that she is his cousin Simi." },
      { page: 54, difficulty: "MEDIUM", category: "Character relationships", text: "How does Simi respond when she realizes the customer is Ade?", options: { A: "She drops her bowl of drinks and embraces him", B: "She pretends not to know him", C: "She asks him to leave the car", D: "She calls Jerry for help" }, correct: "A", explanation: "Simi is surprised and drops her bowl before greeting Ade and embracing him." },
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
