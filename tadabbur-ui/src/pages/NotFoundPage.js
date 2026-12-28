import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { GirihRosette } from '../components/motion';

export default function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center text-center">
      <Helmet>
        <title>الصفحة غير موجودة | منصة تدبر</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <GirihRosette className="w-40 h-40 text-gold-600 dark:text-gold-400" />
      <h1 className="title-primary mt-8 !mb-2">الصفحة غير موجودة</h1>
      <p className="text-lg text-ink-light dark:text-sand-300">الرابط غير صحيح أو أن الصفحة نُقلت.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link to="/" className="btn-gold px-8 py-3">الرئيسية</Link>
        <Link to="/surahs" className="px-8 py-3 rounded-full font-bold border border-emerald-700/40 text-emerald-800 dark:text-emerald-300 hover:border-emerald-700 transition-colors">فهرس السور</Link>
      </div>
    </div>
  );
}
