import React, { useState } from "react";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { CountUp, EASE_OUT, GirihRosette, GrowBar, Reveal, WordReveal } from "../components/motion";
import SurahRing from "../components/home/SurahRing";
import DailyDua from "../components/home/DailyDua";
import { useQuranData } from "../context/QuranDataContext";
import { getLastSurah, surahLink } from "../utils/lastSurah";

const VERSE = "﴿ كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِّيَدَّبَّرُوا آيَاتِهِ وَلِيَتَذَكَّرَ أُولُو الْأَلْبَابِ ﴾";

const OUTLINE_BUTTON = "px-5 sm:px-8 py-3 sm:py-3.5 sm:text-lg font-bold rounded-full text-white border border-white/30 hover:border-white/70 hover:bg-white/10 transition-colors duration-300";

const STATS = [
  { n: [114], l: "سورة" },
  { n: [6236], l: "آية" },
  { n: [86, 28], l: "سورة مكية / مدنية" },
  { n: [30], l: "جزء" },
  { n: [60], l: "حزب" },
  { n: [23], l: "سنة نزول" },
];

const CONTENT = [
  { to: "/stories", n: 19, text: "قصة قرآنية", desc: "قصة يوسف · قصة موسى وفرعون · قصة أصحاب الكهف · قصة نوح والطوفان" },
  { to: "/duas", n: 53, text: "دعاء قرآني", desc: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً · رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ · رَبِّ اشْرَحْ لِي صَدْرِي" },
  { to: "/amthal", n: 27, text: "مَثَل قرآني", desc: "مَثَلُ الَّذِينَ يُنْفِقُونَ أَمْوَالَهُمْ كَمَثَلِ حَبَّةٍ · مَثَلُهُمْ كَمَثَلِ الَّذِي اسْتَوْقَدَ نَارًا" },
  { to: "/dialogues", n: 25, text: "حوار قرآني", desc: "حوار الله مع الملائكة · حوار إبراهيم مع أبيه · حوار موسى مع الخضر" },
  { to: "/contrasts", n: 36, text: "ثنائية قرآنية", desc: "الدنيا والآخرة · الجنة والنار · الليل والنهار · الملائكة والشياطين" },
  { to: "/aqsam", n: 22, text: "قسم إلهي", desc: "وَالْعَصْرِ · وَالضُّحَى · وَالتِّينِ وَالزَّيْتُونِ · وَالشَّمْسِ وَضُحَاهَا" },
  { to: "/nasikh", n: 23, text: "حالة نسخ", desc: "تدرج تحريم الخمر · نسخ عدة المتوفى عنها زوجها · اتجاه القبلة" },
  { to: "/asma", n: 99, text: "اسماً لله الحسنى", desc: "الأسماء والصفات الإلهية كما وردت في القرآن الكريم" },
];

const STRUCTURE = [
  { n: 15, t: "سجدة تلاوة", d: "الأعراف · الرعد · النحل · الإسراء · مريم · الحج (٢) · الفرقان · النمل · السجدة · ص · فصلت · النجم · الانشقاق · العلق" },
  { n: 29, t: "سورة بحروف مقطعة", d: "الم (6 سور) · حم (7 سور) · طسم (2) · المص · كهيعص · طه · يس · ص · ق · ن · المر · طس" },
  { n: 14, t: "تركيبة حروف مقطعة", d: "" },
  { n: 6, t: "سور بأسماء أنبياء", d: "يونس · هود · يوسف · إبراهيم · محمد · نوح" },
  { n: 1, t: "سورة باسم امرأة", d: "سورة مريم (19)" },
  { n: 113, t: "سورة تبدأ بالبسملة", d: "جميع السور ما عدا سورة التوبة · البسملة في الفاتحة هي الآية الأولى" },
  { n: 5, t: "سور تبدأ بالحمد", d: "الفاتحة · الأنعام · الكهف · سبأ · فاطر" },
  { n: 7, t: "سور تبدأ بالتسبيح", d: "الإسراء (سبحان) · الحديد · الحشر · الصف · الجمعة · التغابن (سَبَّحَ/يُسَبِّحُ) · الأعلى (سَبِّحِ)" },
];

const RECORDS = [
  { l: "أطول سورة", v: "البقرة", s: "286 آية" },
  { l: "أقصر سورة", v: "الكوثر", s: "3 آيات" },
  { l: "أطول آية", v: "آية الدَّيْن", s: "البقرة 2:282" },
  { l: "أقصر آية", v: "طه، يس، حم", s: "حرف أو حرفان" },
  { l: "أعظم آية", v: "آية الكرسي", s: "البقرة 2:255" },
  { l: "السورة الوحيدة بلا بسملة", v: "التوبة", s: "سورة 9" },
];

const OPENINGS = [
  { t: "جملة خبرية", c: 32, e: "إنا أنزلناه، قد أفلح، ألهاكم" },
  { t: "الحروف المقطعة", c: 29, e: "الم، حم، يس، طه، ص، ق، ن" },
  { t: "أمر أو نداء", c: 17, e: "قل، يا أيها الناس، يا أيها النبي" },
  { t: "القَسَم", c: 15, e: "والعصر، والفجر، والضحى، والشمس" },
  { t: "الحمد والتسبيح", c: 14, e: "الحمد لله، سبحان، تبارك" },
  { t: "شرطية أو زمانية", c: 7, e: "إذا وقعت، إذا جاء، إذا زلزلت" },
];
const MAX_OPENING = Math.max(...OPENINGS.map((o) => o.c));

const PEOPLE = [
  { n: 25, t: "نبيًا مذكورًا", d: "موسى · إبراهيم · نوح · عيسى · داود · سليمان · يوسف · يعقوب · إسحاق · إسماعيل · زكريا · يحيى · هارون · آدم · أيوب · يونس · هود · صالح · شعيب · لوط..." },
  { n: 19, t: "شخصية بارزة", d: "مريم · لقمان · ذو القرنين · طالوت · زيد بن حارثة · فرعون · هامان · قارون · السامري · أصحاب الكهف · ذو الكفل..." },
  { n: 17, t: "جماعة وأمة", d: "بنو إسرائيل · الحواريون · قريش · الروم · الأعراب · الأنصار · المهاجرون · أهل الكتاب · المشركون · المنافقون..." },
  { n: 25, t: "أمة تاريخية مذكورة", d: "قوم نوح · عاد · ثمود · قوم لوط · أصحاب مدين · المؤتفكات · قوم تبع · أصحاب الرس · أصحاب الأيكة..." },
];

function SectionTitle({ children, link }) {
  return (
    <div className="mb-8 md:mb-10">
      <Reveal className="flex items-end justify-between gap-4 pb-4">
        <h2 className="title-primary !mb-0">{children}</h2>
        {link && (
          <Link to={link.to} className="group shrink-0 inline-flex items-center gap-2 py-2 font-bold text-emerald-700 dark:text-emerald-400">
            {link.label}
            <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
          </Link>
        )}
      </Reveal>
      <GrowBar className="h-px" duration={1.1} barClassName="bg-gradient-to-l from-gold-accent via-gold-accent/40 to-transparent" />
    </div>
  );
}

// Plain figures with their details always visible, so nothing depends on hovering
function FigureList({ items, columns }) {
  return (
    <div className={`grid gap-x-10 gap-y-10 sm:grid-cols-2 ${columns}`}>
      {items.map((item, i) => (
        <Reveal key={item.t} delay={(i % 4) * 0.08}>
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-serif font-bold text-gradient-gold leading-tight"><CountUp value={item.n} /></span>
            <h3 className="!font-sans text-lg font-bold text-ink dark:text-sand-50">{item.t}</h3>
          </div>
          {item.d && <p className="mt-2 text-sm leading-7 text-ink-light dark:text-sand-300">{item.d}</p>}
        </Reveal>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { surahsList, loading } = useQuranData();
  const [lastSurah] = useState(getLastSurah);

  return (
    <div className="w-full space-y-24 md:space-y-32 pb-20 font-sans">
      <Helmet>
        <title>منصة تدبر القرآن الكريم | الرئيسية</title>
        <meta name="description" content="منصة متقدمة لتدبر القرآن الكريم، استكشاف الأحكام، القصص، المتشابهات، البلاغة، باستخدام أحدث تقنيات البحث وتصور البيانات." />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "منصة تدبر",
            "url": window.location.origin
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "منصة تدبر",
            "url": window.location.origin,
            "logo": `${window.location.origin}/logo512.png`
          })}
        </script>
      </Helmet>

      {/* Hero */}
      <section className="!mt-0 relative isolate overflow-hidden rounded-[2rem] md:rounded-[2.5rem] bg-[#04352a] px-6 py-14 md:px-16 md:py-28 text-center shadow-2xl shadow-emerald-950/20">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_40%,#0a6a50,#04352a_55%,#02241d)]" />
        <div className="absolute inset-0 -z-10 girih-pattern text-gold-accent opacity-[0.06]" />
        <div className="absolute inset-0 -z-10 flex items-center justify-center rosette-halo">
          <GirihRosette spin className="shrink-0 w-[620px] md:w-[900px] text-gold-accent opacity-25" />
        </div>

        <h1 className="!font-serif text-3xl sm:text-4xl lg:text-[3.4rem] font-bold text-white !leading-[2] max-w-4xl mx-auto text-balance">
          <WordReveal text={VERSE} delay={0.3} />
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.7, ease: EASE_OUT }}
        >
          <p className="mt-6 mx-auto max-w-2xl text-lg md:text-xl leading-loose text-emerald-50/90">
            منصة شاملة لتدبّر القرآن: استكشف البنية العددية والمعمارية الموضوعية والأنماط اللغوية للقرآن الكريم برؤية تقنية معاصرة.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {lastSurah && (
              <Link to={surahLink(lastSurah.id, lastSurah.reading)} className="btn-gold px-8 py-3.5 text-lg">تابع سورة {lastSurah.name}</Link>
            )}
            <Link to="/surahs" className={lastSurah ? OUTLINE_BUTTON : "btn-gold px-8 py-3.5 text-lg"}>تصفح السور</Link>
            <Link to="/graph" className={OUTLINE_BUTTON}>شبكة العلاقات</Link>
          </div>
        </motion.div>
      </section>

      {/* Key figures */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-y-10">
        {STATS.map((stat, i) => (
          <Reveal key={stat.l} delay={i * 0.07} className="text-center px-2 lg:border-l lg:last:border-l-0 border-gold-accent/30">
            <div className="text-4xl md:text-[2.75rem] leading-tight font-serif font-bold text-gradient-gold">
              {stat.n.map((n, j) => (
                <React.Fragment key={n}>{j > 0 && " / "}<CountUp value={n} /></React.Fragment>
              ))}
            </div>
            <div className="mt-1 text-ink-light dark:text-sand-300 font-medium">{stat.l}</div>
          </Reveal>
        ))}
      </section>

      {/* Every surah at a glance */}
      {(loading || surahsList.length > 0) && (
        <section>
          <SectionTitle link={{ to: "/surahs", label: "فهرس السور" }}>خريطة السور</SectionTitle>
          {surahsList.length ? <SurahRing surahs={surahsList} /> : <div className="h-[560px] rounded-[2rem] bg-sand-200/40 dark:bg-white/5 animate-pulse" />}
        </section>
      )}

      <DailyDua />

      {/* Content, each figure opening its section */}
      <section>
        <SectionTitle>محتوى القرآن</SectionTitle>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CONTENT.map((item, i) => (
            <Reveal key={item.to} delay={(i % 4) * 0.08}>
              <Link to={item.to} className="door-card group">
                <GirihRosette duration={2} className="absolute -left-16 -bottom-16 w-52 text-gold-accent opacity-25 transition duration-700 ease-out group-hover:rotate-45 group-hover:opacity-60" />
                <span className="flex items-baseline gap-2.5">
                  <span className="text-4xl font-serif font-bold text-gradient-gold leading-tight"><CountUp value={item.n} /></span>
                  <span className="text-lg font-bold text-ink dark:text-sand-50">{item.text}</span>
                </span>
                <span className="relative block mt-3 text-sm leading-7 text-ink-light dark:text-sand-300">{item.desc}</span>
                <ArrowLeft className="absolute left-6 top-8 w-5 h-5 text-emerald-700 dark:text-emerald-400 transition-transform duration-300 group-hover:-translate-x-1.5" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Structure of the surahs */}
      <section>
        <SectionTitle link={{ to: "/surahs", label: "فهرس السور" }}>السور والبنية</SectionTitle>
        <FigureList items={STRUCTURE} columns="lg:grid-cols-4" />
      </section>

      {/* Records */}
      <Reveal as="section" className="relative isolate overflow-hidden rounded-[2rem] bg-emerald-900 dark:bg-emerald-950 px-6 py-10 md:p-14">
        <div className="absolute inset-0 -z-10 girih-pattern text-gold-accent opacity-[0.07]" />
        <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {RECORDS.map((r) => (
            <div key={r.l}>
              <dt className="text-emerald-200/90">{r.l}</dt>
              <dd className="mt-1 text-3xl font-serif font-bold text-white leading-relaxed">
                {r.v} <span className="text-base font-sans font-normal text-gold-300 whitespace-nowrap">{r.s}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>

      {/* How surahs open */}
      <section>
        <SectionTitle>كيف تبدأ السور الـ 114</SectionTitle>
        <ul className="space-y-7">
          {OPENINGS.map((row, i) => (
            <Reveal as="li" key={row.t} delay={i * 0.05} className="grid grid-cols-[1fr_auto] md:grid-cols-[11rem_1fr_3rem] items-center gap-x-6 gap-y-2">
              <span className="text-lg font-bold text-ink dark:text-sand-50">{row.t}</span>
              <span className="md:order-last text-2xl font-serif font-bold text-emerald-800 dark:text-emerald-400 text-left"><CountUp value={row.c} /></span>
              <div className="col-span-2 md:col-span-1">
                <GrowBar
                  className="h-3 rounded-full bg-sand-200/60 dark:bg-white/10 overflow-hidden"
                  barClassName="rounded-full bg-gradient-to-l from-emerald-800 to-emerald-500"
                  width={`${(row.c / MAX_OPENING) * 100}%`}
                  delay={0.15 + i * 0.08}
                />
                <p className="mt-2 text-sm text-ink-light dark:text-sand-300">{row.e}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* People */}
      <section>
        <SectionTitle link={{ to: "/characters", label: "شخصيات القرآن" }}>الأنبياء والشخصيات</SectionTitle>
        <FigureList items={PEOPLE} columns="lg:grid-cols-4" />
      </section>
    </div>
  );
}
