import React, { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Helmet } from "react-helmet-async";
import axios from "axios";
import { useQuranData } from "../context/QuranDataContext";
import { ArrowLeft, ArrowRight, BookOpen, MapPin, Moon, ChevronDown, BookMarked, BookOpenCheck, Headphones, Play } from "lucide-react";
import { API_BASE } from "../config";
import { useMp3Quran } from "../context/Mp3QuranContext";
import AudioTafsirSection from "../components/AudioTafsirSection";
import MushafReadingSection from "../components/surah/MushafReadingSection";
import TafsirSection from "../components/surah/TafsirSection";
import TopicsSection from "../components/surah/TopicsSection";
import NotFoundPage from "./NotFoundPage";
import { saveLastSurah, surahLink } from "../utils/lastSurah";

const TAFSIR_OPTIONS = [
  { id: 14, name: 'تفسير ابن كثير', slug: 'ar-tafsir-ibn-kathir' },
  { id: 90, name: 'تفسير القرطبي', slug: 'ar-tafseer-al-qurtubi' },
  { id: 16, name: 'التفسير الميسر', slug: 'ar-tafsir-muyassar' },
  { id: 91, name: 'تفسير السعدي', slug: 'ar-tafseer-al-saddi' },
  { id: 93, name: 'التفسير الوسيط (طنطاوي)', slug: 'ar-tafsir-al-wasit' },
  { id: 94, name: 'تفسير البغوي', slug: 'ar-tafsir-al-baghawi' },
  { id: 15, name: 'تفسير الطبري', slug: 'ar-tafsir-al-tabari' },
];

export default function SurahDetailsPage() {
  const { id } = useParams();
  const isValid = /^\d+$/.test(id) && Number(id) >= 1 && Number(id) <= 114;
  return isValid ? <SurahDetails id={String(Number(id))} /> : <NotFoundPage />;
}

// Panels open below the header card, so bring a newly opened one into view
function Panel({ open, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    return () => clearTimeout(timer);
  }, [open]);
  return <div ref={ref} className="scroll-mt-24 empty:hidden">{children}</div>;
}

function SurahDetails({ id }) {
  const { isRtl, surahs } = useQuranData();

  const [searchParams] = useSearchParams();

  // Component Visibilities
  const [showTafsirMenu, setShowTafsirMenu] = useState(false);
  const [selectedTafsir, setSelectedTafsir] = useState(null);
  const [showReadSection, setShowReadSection] = useState(searchParams.get("read") === "1");
  const { mp3PlayerState, openMp3Player, closeMp3Player } = useMp3Quran();
  const [showAudioTafsir, setShowAudioTafsir] = useState(false);

  const showAudioPlayer = mp3PlayerState.isOpen && mp3PlayerState.surahNumber === (parseInt(id) || 1);

  const surahObj = surahs?.[id] || {};
  const surahName = surahObj?.name_ar || `سورة ${id}`;
  const mainTheme = surahObj?.theme_ar || "";
  // Data cached from an older API holds the theme here instead of real names
  const otherNames = mainTheme.includes(surahObj?.other_names) ? "" : surahObj?.other_names || "";
  const namingReason = surahObj?.naming_reason || "";

  const isMakki = surahObj?.revelation_type?.toLowerCase?.() === 'makki';
  const revelationType = isMakki ? 'مكية' : 'مدنية';

  useEffect(() => {
    if (surahObj.name_ar) saveLastSurah({ id: Number(id), name: surahObj.name_ar, reading: showReadSection });
  }, [id, surahObj.name_ar, showReadSection]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "الرئيسية",
        "item": window.location.origin
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "فهرس السور",
        "item": `${window.location.origin}/surahs`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": surahName,
        "item": window.location.href
      }
    ]
  };

  const surahJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": surahName,
    "alternateName": surahObj?.surah_name_en || surahObj?.name_en,
    "description": namingReason || `تفاصيل ومحاور ${surahName}`,
    "publisher": {
      "@type": "Organization",
      "name": "منصة تدبر"
    },
    "genre": "Religious Text",
    "about": {
      "@type": "Thing",
      "name": "القرآن الكريم"
    }
  };

  // API_BASE is imported from config

  const { data: topics = [], isLoading: topicsLoading } = useQuery({
    queryKey: ['surah-topics', id],
    queryFn: async () => {
      const res = await axios.get(`${API_BASE}/surahs/${id}/topics`);
      return res.data.topics || [];
    },
    staleTime: 1000 * 60 * 30, // 30 mins cache
  });

  const handleSelectTafsir = (tafsir) => {
    setSelectedTafsir(tafsir);
    setShowTafsirMenu(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fade pb-20">
      <Helmet>
        <title>{`سورة ${surahName.replace(/^سورة /, '')} | منصة تدبر`}</title>
        <meta name="description" content={`تصفح سورة ${surahName.replace(/^سورة /, '')}، استكشف محاورها، مسمياتها، وسبب التسمية مع تلاوات صوتية وتفاسير متنوعة.`} />
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(surahJsonLd)}
        </script>
      </Helmet>
      
      {/* Back Navigation */}
      <div className="flex items-center">
        <Link
          to="/surahs"
          className="flex items-center gap-2 text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 font-medium bg-white dark:bg-gray-800 px-4 py-2 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-colors"
        >
          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{isRtl ? "العودة للفهرس" : "Back to Index"}</span>
        </Link>
      </div>

      {/* Surah Header Card */}
      <div className="relative bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-[2rem] p-8 md:p-16 text-center shadow-2xl border border-emerald-700/50">
        <div className="absolute inset-0 rounded-[2rem] opacity-10 pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23d97706\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-14 h-14 mb-4 bg-emerald-800/50 border border-emerald-600 rounded-2xl flex items-center justify-center text-gold-400 text-xl font-bold">
            {id}
          </div>

          <h1 className="text-5xl md:text-7xl font-serif text-white font-bold mb-2 tracking-tight drop-shadow-md" style={{ lineHeight: '1.2' }}>
            {surahName}
          </h1>

          {mainTheme && (
            <p className="text-emerald-100/90 font-serif text-lg md:text-xl mb-6 max-w-2xl leading-relaxed">
              {mainTheme}
            </p>
          )}

          {otherNames && (
            <div className="text-emerald-200/80 font-serif text-lg md:text-xl mb-6 flex items-center gap-2 flex-wrap justify-center">
              <span className="text-xs px-2 py-0.5 border border-emerald-600 rounded text-emerald-300 bg-emerald-900/50">مسميات أخرى</span>
              {otherNames}
            </div>
          )}

          <div className="flex items-center gap-4 text-emerald-100/90 font-medium">
            <div className="flex items-center gap-1.5 bg-emerald-800/60 px-4 py-1.5 rounded-full border border-emerald-600/50 backdrop-blur-sm">
              {isMakki ? <Moon className="w-4 h-4 text-gold-400" /> : <MapPin className="w-4 h-4 text-emerald-400" />}
              <span>{revelationType}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-800/60 px-4 py-1.5 rounded-full border border-emerald-600/50 backdrop-blur-sm">
              <BookOpen className="w-4 h-4 text-gold-400" />
              <span>{topicsLoading ? 'المحاور...' : `${topics.length} ${topics.length >= 3 && topics.length <= 10 ? 'محاور' : 'محورًا'}`}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-2xl mx-auto">
            <button
              onClick={() => setShowReadSection(!showReadSection)}
              className="btn-gold w-full gap-2 px-3 py-3 !rounded-2xl"
            >
              <BookOpenCheck className="w-5 h-5" />
              <span>{showReadSection ? 'إخفاء المصحف' : 'قراءة'}</span>
            </button>

            <button
              onClick={() => showAudioPlayer ? closeMp3Player() : openMp3Player(parseInt(id) || 1, surahName)}
              className={`w-full flex items-center justify-center gap-2 px-3 py-3 rounded-2xl transition-all duration-300 font-bold active:scale-95 ${showAudioPlayer
                  ? 'bg-emerald-400 text-emerald-950'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10 backdrop-blur-md'
                }`}
            >
              <Play className="w-5 h-5" />
              <span>{showAudioPlayer ? 'إخفاء المشغل' : 'استماع'}</span>
            </button>

            {/* Tafsir Dropdown Button */}
            <div className="relative">
              <button
                onClick={() => setShowTafsirMenu(!showTafsirMenu)}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl transition-all duration-300 font-bold ${selectedTafsir
                    ? 'bg-gold-500 text-black shadow-[0_0_20px_rgba(217,119,6,0.3)]'
                    : 'bg-white/10 text-white hover:bg-white/20 border border-white/10 backdrop-blur-md'
                  }`}
              >
                <BookMarked className="w-5 h-5 hidden sm:block" />
                <span>{selectedTafsir ? selectedTafsir.name.replace('تفسير ', '') : 'التفاسير'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showTafsirMenu ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showTafsirMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full mt-2 left-0 right-0 sm:right-auto sm:w-64 min-w-[13rem] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                  >
                    <div className="p-2 max-h-72 overflow-y-auto custom-scrollbar">
                      {TAFSIR_OPTIONS.map((tafsir) => (
                        <button
                          key={tafsir.id}
                          onClick={() => handleSelectTafsir(tafsir)}
                          className={`w-full text-right px-4 py-3 rounded-xl text-sm font-medium transition-colors ${selectedTafsir?.id === tafsir.id
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                        >
                          {tafsir.name}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => setShowAudioTafsir(!showAudioTafsir)}
              className={`w-full flex items-center justify-center gap-2 px-3 py-3 rounded-2xl transition-all duration-300 font-bold active:scale-95 ${showAudioTafsir
                  ? 'bg-emerald-400 text-emerald-950'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/10 backdrop-blur-md'
                }`}
            >
              <Headphones className="w-5 h-5 hidden sm:block" />
              <span>{showAudioTafsir ? 'إخفاء' : 'التفسير الصوتي'}</span>
            </button>
          </div>

          {namingReason && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 max-w-2xl w-full self-center bg-black/20 backdrop-blur-md border border-emerald-500/30 rounded-2xl p-6 text-center shadow-inner"
            >
              <h3 className="text-gold-400 text-sm font-bold mb-3 flex items-center gap-2 justify-center">
                <span className="text-lg">💡</span> سبب تسمية السورة
              </h3>
              <p className="text-emerald-50/90 text-sm md:text-base leading-relaxed">
                {namingReason}
              </p>
            </motion.div>
          )}

          {id !== "9" && id !== 9 && (
            <div className="mt-10 text-2xl md:text-3xl text-gold-400 font-serif opacity-90 drop-shadow-sm">
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
            </div>
          )}
        </div>
      </div>

      {/* Tafsir Section */}
      <Panel open={selectedTafsir}>
      <TafsirSection 
        id={id} 
        surahName={surahName} 
        selectedTafsir={selectedTafsir} 
        closeTafsir={() => setSelectedTafsir(null)} 
      />
      </Panel>

      {/* Audio Tafsir Section */}
      <Panel open={showAudioTafsir}>
      <AnimatePresence>
        {showAudioTafsir && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8"
          >
            <AudioTafsirSection initialSuraId={id} />
          </motion.div>
        )}
      </AnimatePresence>
      </Panel>

      {/* Read Surah Section */}
      <Panel open={showReadSection}>
      <MushafReadingSection 
        id={id} 
        surahName={surahName} 
        surahObj={surahObj} 
        showReadSection={showReadSection} 
        setShowReadSection={setShowReadSection} 
      />
      </Panel>

      {/* Topics Section */}
      <TopicsSection topics={topics} isLoading={topicsLoading} />

      {/* Neighbouring surahs; the mushaf stays open for whoever is reading */}
      <nav aria-label="السورة السابقة والتالية" className="grid grid-cols-2 gap-4 pt-4">
        {[Number(id) - 1, Number(id) + 1].map((n, i) => (n < 1 || n > 114 ? <span key={n} /> : (
          <Link
            key={n}
            to={surahLink(n, showReadSection)}
            className={`group flex items-center gap-3 p-4 md:p-6 rounded-2xl bg-white dark:bg-ink border border-sand-200/70 dark:border-white/10 hover:border-gold-accent transition-colors ${i ? 'justify-end text-left' : ''}`}
          >
            {!i && <ArrowRight className="w-5 h-5 shrink-0 text-emerald-700 dark:text-emerald-400 transition-transform duration-300 group-hover:translate-x-1" />}
            <span>
              <span className="block text-sm text-ink-light dark:text-sand-300">{i ? 'السورة التالية' : 'السورة السابقة'}</span>
              <span className="block font-serif text-2xl font-bold leading-normal text-emerald-900 dark:text-emerald-100">{surahs?.[n]?.name_ar || n}</span>
            </span>
            {!!i && <ArrowLeft className="w-5 h-5 shrink-0 text-emerald-700 dark:text-emerald-400 transition-transform duration-300 group-hover:-translate-x-1" />}
          </Link>
        )))}
      </nav>

    </div>
  );
}
