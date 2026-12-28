import React from 'react';
import { GirihRosette } from '../motion';

const PageLoader = ({ label = 'جاري التحميل...' }) => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6" role="status">
    <GirihRosette loop duration={1.6} className="w-28 h-28 text-gold-600 dark:text-gold-400" />
    <p className="text-lg font-medium text-emerald-800 dark:text-emerald-200">{label}</p>
  </div>
);

export default PageLoader;
