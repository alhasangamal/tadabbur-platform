import React from 'react';

/** Grey shapes in the layout of what is loading, so nothing jumps when it arrives. */
export const Bone = ({ className = '' }) => <div className={`skeleton rounded-lg ${className}`} />;

const Loading = ({ label, className, children }) => (
  <div role="status" className={className}>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);

export const CardsSkeleton = ({ count = 6, label = 'جاري التحميل...' }) => (
  <Loading label={label} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="glass-card space-y-5 p-6">
        <div className="flex items-start justify-between">
          <Bone className="h-12 w-12 !rounded-2xl" />
          <Bone className="h-7 w-20 !rounded-full" />
        </div>
        <Bone className="h-8 w-2/5" />
        <Bone className="h-4 w-1/4" />
        <div className="flex justify-between border-t border-sand-200/70 pt-4 dark:border-white/10">
          <Bone className="h-6 w-20" />
          <Bone className="h-6 w-20" />
        </div>
      </div>
    ))}
  </Loading>
);

/** Fallback while a page's code loads: title, search box, cards. */
export const PageSkeleton = ({ label }) => (
  <div className="space-y-10">
    <div className="flex flex-col items-center gap-4 pt-4">
      <Bone className="h-10 w-3/5 max-w-sm" />
      <Bone className="h-4 w-4/5 max-w-md" />
    </div>
    <Bone className="mx-auto h-16 max-w-3xl !rounded-3xl" />
    <CardsSkeleton label={label} />
  </div>
);

const WIDTHS = ['w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-full', 'w-10/12', 'w-3/5'];

export const VersesSkeleton = ({ label = 'جاري تحميل الآيات...' }) => (
  <Loading label={label} className="flex flex-col items-center gap-7 px-4 py-10">
    {WIDTHS.map((width, i) => <Bone key={i} className={`h-7 ${width}`} />)}
  </Loading>
);

export const ParagraphsSkeleton = ({ count = 3, label = 'جاري التحميل...' }) => (
  <Loading label={label} className="space-y-6">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="space-y-3 rounded-2xl border border-gray-100 p-6 dark:border-gray-700/50">
        <Bone className="mb-4 h-8 w-24" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-11/12" />
        <Bone className="h-4 w-2/3" />
      </div>
    ))}
  </Loading>
);

export const PlayerSkeleton = ({ label = 'جاري التحميل...' }) => (
  <Loading label={label} className="flex items-center gap-4 rounded-2xl border border-gray-100 p-6 dark:border-gray-700">
    <Bone className="h-14 w-14 shrink-0 !rounded-full" />
    <div className="flex-1 space-y-3">
      <Bone className="h-5 w-1/2" />
      <Bone className="h-2 w-full" />
    </div>
  </Loading>
);
