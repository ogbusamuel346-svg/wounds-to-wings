import nextEnv from "@next/env";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

nextEnv.loadEnvConfig(process.cwd());
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing from the local environment.");

const batches = [
  {
    number: 2,
    title: "Fragility",
    summary: "After Uncle Deji tells Ade that the doctors could not save his father, Ade struggles to accept the loss and is overwhelmed by grief. The chapter recalls his father's warmth and his dream of becoming an ophthalmologist, a goal strengthened after Ade met a blind drummer at a talent event. Ade's father had encouraged that ambition, but his death leaves Ade dependent on Uncle Deji's household. The chapter closes with Ade facing bereavement and an uncertain new life with his uncle's family.",
    questions: [
      { page: 12, difficulty: "EASY", category: "Plot and events", text: "What news does Uncle Deji give Ade at the start of Chapter Two?", options: { A: "The doctors were unable to save Ade's father", B: "Ade has received a university offer", C: "The family trip has been cancelled", D: "Jerry has won the competition" }, correct: "A", explanation: "Uncle Deji comes to Ade in the hospital reception and tells him that the medical team could not save his father." },
      { page: 12, difficulty: "MEDIUM", category: "Character and emotions", text: "How does Ade initially react to Uncle Deji's announcement?", options: { A: "He freezes and struggles to process the news", B: "He immediately leaves to call his classmates", C: "He argues with the doctors", D: "He begins planning the funeral" }, correct: "A", explanation: "Ade describes becoming still and speechless, caught between disbelief and horror as he tries to understand what he has heard." },
      { page: 12, difficulty: "MEDIUM", category: "Causes and consequences", text: "Why does Ade try to stop Uncle Deji from calling his wife?", options: { A: "Ade fears that making the call will make the death feel real", B: "Ade wants to deliver the news himself at school", C: "Ade thinks the phone belongs to the hospital", D: "Ade is waiting for his father to call" }, correct: "A", explanation: "Ade is still in shock and pleads with his uncle not to call because he cannot face accepting the death." },
      { page: 13, difficulty: "EASY", category: "Character and motivation", text: "What profession does Ade hope to pursue?", options: { A: "Ophthalmologist", B: "Lawyer", C: "Graphic artist", D: "Business consultant" }, correct: "A", explanation: "Ade explains that becoming an ophthalmologist is his dream and that he is interested in eyesight and light." },
      { page: 14, difficulty: "MEDIUM", category: "Plot and events", text: "Which experience helped strengthen Ade's interest in ophthalmology?", options: { A: "Meeting a talented blind drummer at a talent event", B: "Helping Jerry prepare for a competition", C: "Working in Uncle Deji's business", D: "Visiting a law office with Mrs Deji" }, correct: "A", explanation: "At a talent event, Ade is impressed by a blind drummer's skill and later learns that an eye illness had caused the drummer's blindness." },
      { page: 13, difficulty: "EASY", category: "Character relationships", text: "What playful name did Ade's father often use for him?", options: { A: "Doctor", B: "Professor", C: "Captain", D: "Champion" }, correct: "A", explanation: "Ade recalls that his father called him Doctor, especially when he wanted to get Ade's attention." },
      { page: 14, difficulty: "MEDIUM", category: "Character relationships", text: "Who takes Ade into their household after his father's death?", options: { A: "Uncle Deji and his family", B: "Jerry and his parents", C: "Mr Gideon and his team", D: "The hospital staff" }, correct: "A", explanation: "The family decides that Ade will live with Uncle Deji, his father's only sibling." },
      { page: 15, difficulty: "EASY", category: "Important details", text: "What are the names of Uncle Deji's two children?", options: { A: "David and Simi", B: "Jerry and Amaka", C: "Ara and Agbara", D: "Gideon and Fredrick" }, correct: "A", explanation: "Ade meets his cousins David and Simi after moving into Uncle Deji's home." },
      { page: 15, difficulty: "HARD", category: "Important details", text: "According to the autopsy note, what caused Ade's father's death?", options: { A: "Asphyxia following a laryngospasm-related airway obstruction", B: "A road collision during the trip", C: "A long-term heart condition", D: "An infection acquired in hospital" }, correct: "A", explanation: "The note at the chapter's end attributes the death to asphyxia from a laryngospasm-induced airway obstruction and says immediate care was not received within the stated period." },
      { page: 13, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Ade's grief reveal about the way he remembers his father?", options: { A: "His memories and his father's influence make the loss especially painful", B: "He had rarely spent time with his father", C: "He is mainly worried about his school results", D: "He believes his father wanted him to abandon his dream" }, correct: "A", explanation: "Ade connects the depth of his grief to the memories they shared and to the father's care and encouragement." },
    ],
  },
  {
    number: 3,
    title: "Through the Tides",
    summary: "Ade begins living with Uncle Deji's family and faces a long pause in his education while he waits for a way forward. He chooses to learn graphic design because he sees it as a practical skill that could support him while keeping his ambition to become an ophthalmologist alive. With training and encouragement from Mr Gideon and Amaka, Ade studies design and works toward buying a laptop. Financial strain and conflict at home make the path harder, so he takes temporary work and sells drinks to raise money. Near the chapter's end, Simi brings him a message from Mr Fredrick, a former supporter, offering another opportunity.",
    questions: [
      { page: 16, difficulty: "EASY", category: "Character relationships", text: "Who is Simi in relation to Ade?", options: { A: "His cousin in Uncle Deji's household", B: "His classmate from WAEC", C: "His graphic design manager", D: "His father's sister" }, correct: "A", explanation: "Uncle Deji introduces Simi as Ade's cousin when Ade arrives at the family home." },
      { page: 16, difficulty: "MEDIUM", category: "Plot and events", text: "What occupies much of Ade's time during his first long period at home?", options: { A: "Household chores while he waits for a way to continue his studies", B: "Travelling with his uncle on business", C: "Preparing Jerry for the talent hunt", D: "Working as a hospital assistant" }, correct: "A", explanation: "Ade says that for months, nearly a year, he mainly washes dishes, cleans and does other chores while hoping to move forward." },
      { page: 16, difficulty: "MEDIUM", category: "Causes and consequences", text: "What happens when Ade tries to apply for work as a supermarket attendant?", options: { A: "Uncle Deji rejects the idea and takes the application letter", B: "Mrs Deji gets him the position immediately", C: "Mr Gideon offers him a full-time job", D: "Simi submits the application for him" }, correct: "A", explanation: "Ade recalls showing Uncle Deji a letter for a nearby supermarket; his uncle rejects the idea and puts the letter in his pocket." },
      { page: 17, difficulty: "MEDIUM", category: "Character and motivation", text: "Why does Ade choose to learn a skill instead of working only to save money?", options: { A: "He believes a skill can give him independence and a lasting way to earn", B: "He wants to avoid further training", C: "He plans to leave Uncle Deji's family immediately", D: "He hopes to enter the talent hunt" }, correct: "A", explanation: "Ade reasons that a skill can help him build a reputation and earn over time, while basic work could leave him easily replaceable." },
      { page: 17, difficulty: "EASY", category: "Important details", text: "Which skill does Ade begin learning?", options: { A: "Graphic design", B: "Nursing", C: "Carpentry", D: "Accounting" }, correct: "A", explanation: "Ade chooses graphic design because he is interested in colour and light and sees demand for design work." },
      { page: 17, difficulty: "EASY", category: "Character relationships", text: "Who leads the graphic design team where Ade trains?", options: { A: "Mr Gideon", B: "Mr Fredrick", C: "Uncle Deji", D: "Mr Moses" }, correct: "A", explanation: "Ade describes Mr Gideon as his training boss, who leads a small team and answers questions." },
      { page: 18, difficulty: "MEDIUM", category: "Character relationships", text: "What shared interest helps Ade and Amaka connect during training?", options: { A: "They both have strong ambitions outside graphic design and study together", B: "They both want to manage the drink shop", C: "They both grew up with Uncle Deji", D: "They both compete as drummers" }, correct: "A", explanation: "Amaka learns design while waiting to study Nursing; she reads medical texts, and Ade joins her, which rekindles his own interest in ophthalmology." },
      { page: 18, difficulty: "MEDIUM", category: "Causes and consequences", text: "Why does Ade pause his graphic design training for a time?", options: { A: "He needs to save for a laptop so he can practise properly", B: "Mr Gideon closes the training studio", C: "He decides to abandon his ambitions", D: "He has to travel with Uncle Deji" }, correct: "A", explanation: "Ade needs a laptop for practical work, so he pauses training and tries to earn enough to buy one." },
      { page: 19, difficulty: "MEDIUM", category: "Plot and events", text: "How does Ade try to earn extra money while working at the drink shop?", options: { A: "He sells drinks individually in the evening and pays the shop back from sales", B: "He borrows money from Jerry", C: "He sells his father's car", D: "He charges customers for graphic design lessons" }, correct: "A", explanation: "Ade negotiates to take a pack of drinks, sell them in smaller units in the evening and repay the shop after making sales." },
      { page: 19, difficulty: "MEDIUM", category: "Character relationships", text: "How does Mr Fredrick respond to Ade's effort to buy a laptop?", options: { A: "He offers financial support and promises to patronize Ade's small business", B: "He tells Ade to stop selling drinks", C: "He offers Ade a place at university", D: "He asks Ade to repay an old loan" }, correct: "A", explanation: "After hearing about Ade's efforts, Mr Fredrick offers him support and says he will buy from Ade." },
      { page: 22, difficulty: "EASY", category: "Plot and events", text: "What does Simi bring Ade near the end of the chapter?", options: { A: "A letter inviting him to visit Mr Fredrick", B: "A laptop from Mr Gideon", C: "A university admission letter", D: "A message from Jerry" }, correct: "A", explanation: "Simi secretly gives Ade an envelope containing Mr Fredrick's invitation to visit and talk." },
      { page: 21, difficulty: "MEDIUM", category: "Themes and lessons", text: "What does Ade's experience in this chapter show about pursuing a goal through setbacks?", options: { A: "He keeps adapting and seeking practical ways to move toward his education and career", B: "He gives up on learning after one obstacle", C: "He expects others to solve every problem for him", D: "He decides that his earlier ambition was meaningless" }, correct: "A", explanation: "Even when his plans are disrupted, Ade looks for work, training and support that can help him continue toward his goals." },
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
} finally {
  await prisma.$disconnect();
}
