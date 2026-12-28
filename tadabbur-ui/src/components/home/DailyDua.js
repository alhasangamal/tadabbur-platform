import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Share2 } from 'lucide-react';
import duas from '../../data/duas_data.json';
import { itemLink } from '../../utils/siteSearch';
import BookmarkButton from '../common/BookmarkButton';
import { Reveal } from '../motion';

const ShareModal = lazy(() => import('../common/ShareModal'));

// Changes at the reader's own midnight and goes through all the duas before repeating
const today = () => {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
};

export default function DailyDua() {
  const [dua] = useState(() => duas[today() % duas.length]);
  const [shareData, setShareData] = useState(null);

  return (
    <>
    <Reveal as="section" className="max-w-4xl mx-auto text-center">
      <h2 className="title-primary !mb-0">دعاء اليوم</h2>
      <p className="mt-4 font-serif text-2xl md:text-4xl !leading-[2.2] text-emerald-950 dark:text-sand-50 text-balance">{dua.النص}</p>
      <p className="mt-3 font-bold text-gold-700 dark:text-gold-400">{dua.السورة}</p>
      <p className="mt-4 mx-auto max-w-2xl text-lg leading-loose text-ink-light dark:text-sand-300">{dua.الغرض}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <BookmarkButton item={{ title: dua.الدعاء, ayah_text: dua.النص, explanation: dua.الغرض }} type="الأدعية" />
        <button onClick={() => setShareData(dua)} aria-label="مشاركة الدعاء" title="مشاركة الدعاء" className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:text-gold-600 dark:hover:text-gold-400 transition-colors">
          <Share2 className="w-5 h-5" />
        </button>
        <Link to={itemLink('/duas', dua.الدعاء)} className="group inline-flex items-center gap-2 px-3 py-2 font-bold text-emerald-700 dark:text-emerald-400">
          تأمّل الدعاء
          <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
        </Link>
      </div>
    </Reveal>
      {shareData && (
        <Suspense fallback={null}>
          <ShareModal isOpen onClose={() => setShareData(null)} data={shareData} type="dua" />
        </Suspense>
      )}
    </>
  );
}
