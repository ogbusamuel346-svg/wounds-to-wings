import Image from "next/image";
import Link from "next/link";

const studySteps = [
  { number: "01", title: "Study chapter by chapter", description: "Build your understanding one part of the novel at a time." },
  { number: "02", title: "Practise JAMB style questions", description: "Check your recall with focused objective questions." },
  { number: "03", title: "Learn from each session", description: "Review your results and see where to revise next." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fffaf0] text-[#33251f]">
      <header className="relative z-10 mx-auto flex max-w-7xl flex-nowrap items-center justify-between gap-x-2 px-3 py-4 sm:gap-x-3 sm:px-8 sm:py-5 lg:px-12">
        <Link className="flex min-w-0 shrink items-center gap-1.5 sm:shrink-0 sm:gap-3" href="/" aria-label="SamEduHub home">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#612f25] text-sm font-black text-[#ffcf61] shadow-sm sm:h-11 sm:w-11 sm:rounded-2xl sm:text-lg">S</span>
          <span className="truncate text-xs font-extrabold tracking-tight text-[#612f25] sm:text-xl">SamEduHub</span>
        </Link>
        <nav className="flex shrink-0 flex-nowrap items-center gap-0.5 whitespace-nowrap text-[11px] font-bold sm:gap-4 sm:text-sm">
          <Link className="whitespace-nowrap rounded-full px-1.5 py-2 text-[#612f25] transition hover:bg-[#f4e7d4] sm:px-4 sm:py-2.5" href="/login">Log in</Link>
          <Link className="whitespace-nowrap rounded-full bg-[#612f25] px-1.5 py-2 text-white shadow-sm transition hover:bg-[#4d241d] sm:px-5 sm:py-2.5" href="/register">Create account</Link>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-8 sm:px-8 md:grid-cols-[1.05fr_.95fr] md:gap-8 md:pb-28 md:pt-10 lg:px-12">
        <div className="absolute -left-32 top-16 h-80 w-80 rounded-full bg-[#f7d989]/30 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 max-w-2xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e8cf9d] bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[.15em] text-[#8b4b2c] shadow-sm sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-[#d87837]" /> JAMB literature practice
          </p>
          <h1 className="font-serif text-5xl font-black leading-[1.04] tracking-[-.04em] text-[#48261f] sm:text-6xl lg:text-7xl">
            From <span className="text-[#bd6532]">wounds</span> to wings.
          </h1>
          <p className="mt-5 max-w-xl font-serif text-2xl font-bold leading-snug text-[#6f3b2b] sm:text-3xl">Prepare for <em>Wounds to Wings</em> with confidence.</p>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#735f52] sm:text-lg">Explore the novel chapter by chapter, practise objective questions and use each result to guide your next revision session.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="inline-flex items-center gap-3 whitespace-nowrap rounded-full bg-[#612f25] px-6 py-3.5 font-bold text-white shadow-[0_10px_24px_rgba(97,47,37,.2)] transition hover:-translate-y-0.5 hover:bg-[#4d241d]">
              Start practising <span aria-hidden="true" className="text-xl text-[#ffcf61]">→</span>
            </Link>
            <Link href="/login" className="whitespace-nowrap rounded-full border border-[#dbc9ad] bg-white/80 px-6 py-3.5 font-bold text-[#612f25] transition hover:bg-white">I have an account</Link>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-[#eadbc3] pt-6 text-sm font-semibold text-[#735f52]">
            <span><b className="mr-2 text-[#bd6532]">11</b> chapters</span>
            <span><b className="mr-2 text-[#bd6532]">JAMB</b> focused</span>
            <span><b className="mr-2 text-[#bd6532]">Your pace</b> your progress</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[550px] py-8 md:py-12">
          <div className="absolute inset-x-8 bottom-3 top-12 rotate-6 rounded-[2.5rem] bg-[#edc46f]" aria-hidden="true" />
          <div className="absolute -right-2 top-4 h-28 w-28 rounded-full border-[18px] border-[#d98245]/20 sm:-right-4 sm:h-36 sm:w-36" aria-hidden="true" />
          <figure className="relative mx-auto w-[72%] max-w-[350px] -rotate-2 overflow-hidden rounded-[1.15rem] border-[7px] border-white bg-white shadow-[0_28px_55px_rgba(75,42,29,.28)] transition duration-500 hover:rotate-0 hover:scale-[1.02] sm:border-[9px]">
            <Image
              src="/images/wounds-to-wings-cover.png"
              alt="Wounds to Wings: A Journey of Reclamation and Rise by Samuel Adekoya, showing white wings against a golden sky"
              width={919}
              height={1300}
              priority
              sizes="(max-width: 768px) 70vw, 350px"
              className="h-auto w-full"
            />
          </figure>
          <figcaption className="relative mx-auto mt-5 w-fit rounded-full border border-[#eadbc3] bg-white/90 px-5 py-2 text-center text-xs font-bold tracking-wide text-[#735f52] shadow-sm sm:text-sm">The novel at the heart of your practice</figcaption>
        </div>
      </section>

      <section className="border-y border-[#eadbc3] bg-[#f7eddb] px-5 py-14 sm:px-8 md:py-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 max-w-xl">
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#bd6532]">Your study path</p>
            <h2 className="mt-2 font-serif text-3xl font-black tracking-tight text-[#48261f] sm:text-4xl">A clearer way to prepare.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {studySteps.map((step) => (
              <article key={step.number} className="rounded-2xl border border-[#e7d4b5] bg-[#fffaf2] p-6 shadow-[0_8px_24px_rgba(97,47,37,.04)] sm:p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#612f25] font-extrabold text-[#ffcf61]">{step.number}</span>
                <h3 className="mt-5 font-serif text-xl font-bold text-[#48261f]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#735f52]">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#fffaf0] px-5 py-14 sm:px-8 md:py-20 lg:px-12" aria-labelledby="walkthrough-title">
        <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-[.8fr_1.2fr] md:gap-14">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#bd6532]">Take a quick tour</p>
            <h2 id="walkthrough-title" className="mt-2 font-serif text-3xl font-black tracking-tight text-[#48261f] sm:text-4xl">See how SamEduHub works.</h2>
            <p className="mt-4 max-w-lg text-base leading-7 text-[#735f52]">Watch a short walkthrough of the student experience, from choosing a practice session to reviewing your results.</p>
            <Link href="/register" className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#612f25] px-6 py-3.5 font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#4d241d]">
              Try it for yourself <span aria-hidden="true" className="text-xl text-[#ffcf61]">→</span>
            </Link>
          </div>
          <div className="overflow-hidden rounded-3xl border border-[#e7d4b5] bg-[#48261f] p-2 shadow-[0_24px_60px_rgba(75,42,29,.18)] sm:p-3">
            <video
              className="aspect-video w-full rounded-2xl bg-[#211612]"
              controls
              playsInline
              preload="metadata"
              poster="/images/wounds-to-wings-cover.png"
              aria-label="SamEduHub student walkthrough video"
            >
              <source src="/videos/sameduhub-student-walkthrough.mp4" type="video/mp4" />
              Your browser does not support embedded video. You can still <a href="/videos/sameduhub-student-walkthrough.mp4">open the walkthrough video</a>.
            </video>
          </div>
        </div>
      </section>

      <footer className="bg-[#48261f] px-5 py-7 text-center text-sm text-[#f4dfb9] sm:px-8">
        <span className="font-bold text-[#ffcf61]">SamEduHub</span><span className="mx-2 text-[#bd8062]">·</span>Wounds to Wings JAMB Practice
      </footer>
    </main>
  );
}
