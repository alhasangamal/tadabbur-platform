import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, BookOpen, Filter } from "lucide-react";
import { useQuranData } from "../context/QuranDataContext";
import ahkamData from "../data/ahkam_data.json";
import DataFilterHeader from "../components/common/DataFilterHeader";
import BookmarkButton from "../components/common/BookmarkButton";
import { cardMotion } from '../components/motion';
import PageStats from '../components/common/PageStats';

export default function AhkamPage() {
  const { isRtl } = useQuranData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("الكل");

  // Get unique categories (flattened and unique)
  const categories = useMemo(() => {
    const allCats = ahkamData.flatMap((item) => item.category || []);
    const uniqueCats = new Set(allCats.filter(Boolean));
    return ["الكل", ...Array.from(uniqueCats)];
  }, []);

  // Filtered data
  const filteredData = useMemo(() => {
    return ahkamData.filter((item) => {
      const matchesCategory = 
        selectedCategory === "الكل" || 
        (Array.isArray(item.category) && item.category.includes(selectedCategory));
      
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = 
        item.short_text.toLowerCase().includes(searchLower) ||
        item.ayah_text.toLowerCase().includes(searchLower) ||
        item.explanation.toLowerCase().includes(searchLower) ||
        item.surah_name.includes(searchQuery);
        
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Stats
  const stats = useMemo(() => [
    { label: "حكم شرعي", value: ahkamData.length },
    { label: "سورة", value: new Set(ahkamData.map(d => d.surah_name)).size },
    { label: "تصنيف فرعي", value: categories.length - 1 },
  ], [categories]);

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto animate-fade">
      {/* Page Header */}
      <section className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-emerald-900 dark:text-emerald-300">
           آيات الأحكام
        </h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg">
          استعراض شامل للآيات التي تضمنت أحكاماً فقهية في العقائد والعبادات والمعاملات، مع شرح ميسر لكل آية.
        </p>
      </section>

      {/* Stats Section */}
      <PageStats stats={stats} />

      {/* Header & Controls */}
      <DataFilterHeader 
        searchTerm={searchQuery}
        setSearchTerm={setSearchQuery} // Note: The component uses setSearchTerm prop but I'll check my component definition
        categories={categories}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        placeholder="ابحث في الأحكام الفقهية أو السور..."
        isRtl={isRtl}
      />

      {/* Rulings Grid */}
      <motion.div 
        layout
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        <AnimatePresence mode="popLayout">
          {filteredData.map((item, idx) => (
            <motion.div
              key={`${item.surah_name}-${item.ayah_number}-${idx}`}
              {...cardMotion(idx)}
              className="group bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border border-emerald-50 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              {/* Card Header */}
              <div className="bg-[#fcfbf7] dark:bg-gray-900 px-6 py-4 flex justify-between items-center border-b border-emerald-50 dark:border-gray-700">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 px-3 py-1 rounded-full text-sm font-bold">
                    {item.surah_name} {item.ayah_number}
                  </div>
                  {Array.isArray(item.category) && item.category.map((cat, cIdx) => (
                    <span key={cIdx} className="text-[10px] font-semibold text-gold-600 dark:text-gold-400 flex items-center gap-1 bg-gold-50 dark:bg-gold-900/20 px-2 py-0.5 rounded-md border border-gold-100/50 dark:border-gold-900/30">
                      <Filter className="w-2.5 h-2.5" />
                      {cat}
                    </span>
                  ))}
                </div>
                <BookmarkButton item={{ title: item.short_text, ayah_text: item.ayah_text, explanation: item.explanation }} type="الأحكام" />
              </div>

              {/* Card Body */}
              <div className="p-8 space-y-6 flex-1">
                {/* Topic Title (Now as Header) */}
                <div className="border-r-4 border-gold-500 pr-4">
                  <h3 className="text-emerald-800 dark:text-emerald-300 font-bold text-xl leading-tight">
                    {item.short_text}
                  </h3>
                </div>

                {/* Ayah Text (Centered below Title) */}
                <div className="verse-card">
                  <p className="quran-text">
                    {item.ayah_text}
                  </p>
                </div>

                {/* Explanation */}
                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter flex items-center gap-2">
                    <BookOpen className="w-4 h-4" /> التفسير والبيان
                  </h4>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg pb-2">
                    {item.explanation}
                  </p>
                </div>
              </div>

              {/* Footer Gradient Accent */}
              <div className="h-1.5 w-full bg-gradient-to-l from-emerald-600 via-gold-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* No Results Fallback */}
      {filteredData.length === 0 && (
        <div className="py-20 text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
            <Search className="w-10 h-10 text-gray-300" />
          </div>
          <h3 className="text-xl font-medium text-gray-500">لم يتم العثور على نتائج تطابق بحثك</h3>
          <button 
            onClick={() => { setSearchQuery(""); setSelectedCategory("الكل"); }}
            className="text-emerald-600 font-bold hover:underline"
          >
            إعادة تعيين المرشحات
          </button>
        </div>
      )}
    </div>
  );
}
