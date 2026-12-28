import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Book, Bookmark, ChevronDown, Home, LayoutGrid, Library, Menu, Moon, Network, Search, Sun, User, X } from 'lucide-react';
import { useQuranData } from '../../context/QuranDataContext';
import { SECTION_GROUPS } from '../../navigation';
import { t } from '../../locales';
import useDialog from '../../hooks/useDialog';
import Sheet from '../common/Sheet';
import { SPRING } from '../motion';

const SearchDialog = lazy(() => import('../search/SearchDialog'));

const NAV_LINKS = [
  { name: 'home', path: '/', icon: Home },
  { name: 'surahs', path: '/surahs', icon: Library },
  { name: 'graph', path: '/graph', icon: Network },
];

const navItemClass = (active) =>
  `relative flex items-center gap-1.5 2xl:gap-2 font-medium transition-colors py-2 px-1.5 2xl:px-0 text-[13px] 2xl:text-sm ${
    active ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400'
  }`;

const iconButtonClass = 'p-2 text-gray-500 dark:text-gray-400 hover:text-gold-600 dark:hover:text-gold-400 transition-colors shrink-0';

// Glides to whichever desktop nav item is active
const NavUnderline = () => (
  <motion.span
    layoutId="nav-underline"
    className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-emerald-500"
    transition={SPRING.snappy}
  />
);

function DesktopGroup({ group, pathname, isOpen, setOpen }) {
  const active = group.links.some((link) => link.path === pathname);
  return (
    <div className="relative" onMouseEnter={() => setOpen(group.title)} onMouseLeave={() => setOpen(null)}>
      <button onClick={() => setOpen(group.title)} aria-expanded={isOpen} className={navItemClass(active)}>
        <group.icon className="w-4 h-4" />
        <span>{group.title}</span>
        <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        {active && <NavUnderline />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full right-0 pt-2 w-64 z-[60]"
          >
            <div className="p-3 space-y-1 rounded-3xl bg-white dark:bg-ink shadow-[var(--glass-shadow)] border border-sand-200/60 dark:border-white/10">
              {group.links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setOpen(null)}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm transition-colors ${
                    pathname === link.path
                      ? 'bg-emerald-700 text-white font-bold'
                      : 'font-medium text-gray-600 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-700 dark:hover:text-emerald-400'
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {link.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileMenuLink({ to, icon: Icon, active, onClick, children }) {
  return (
    <Link
      to={to}
      replace // the sheet added a history entry; Back should skip it
      data-press
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm font-medium ${
        active ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-bold' : 'text-gray-700 dark:text-gray-300'
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      {children}
    </Link>
  );
}

function TabItem({ icon: Icon, label, active, ...props }) {
  const Component = props.to ? Link : 'button';
  return (
    <Component
      {...props}
      data-press
      className={`relative flex flex-col items-center justify-center gap-1 h-16 text-xs font-medium ${active ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400'}`}
    >
      {active && (
        <motion.span
          layoutId="tab-highlight"
          className="absolute top-1.5 w-14 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50"
          transition={SPRING.snappy}
        />
      )}
      <motion.span className="relative" initial={false} animate={{ y: active ? -1 : 0, scale: active ? 1.1 : 1 }} transition={SPRING.bouncy}>
        <Icon className="w-5 h-5" />
      </motion.span>
      <span className="relative">{label}</span>
    </Component>
  );
}

const AppLayout = ({ children }) => {
  const { theme, toggleTheme, lang, isRtl } = useQuranData();
  const { pathname } = useLocation();
  const { scrollYProgress: rawScrollProgress } = useScroll();
  const scrollYProgress = useSpring(rawScrollProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const [openGroup, setOpenGroup] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  useDialog(mobileMenuOpen, () => setMobileMenuOpen(false));

  const closeMenus = () => {
    setOpenGroup(null);
    setMobileMenuOpen(false);
  };
  const openSearch = () => {
    closeMenus();
    setSearchOpen(true);
  };

  // Ctrl+K anywhere, or "/" when not typing
  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (((e.ctrlKey || e.metaKey) && e.code === 'KeyK') || (e.key === '/' && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setOpenGroup(null);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const themeButton = (
    <button onClick={toggleTheme} className={iconButtonClass} title="تغيير المظهر" aria-label="تغيير المظهر">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          className="block"
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );

  return (
    <div className={`min-h-screen overflow-x-clip transition-colors duration-500 font-sans ${isRtl ? 'rtl' : 'ltr'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="fixed inset-0 z-[-1] bg-[#f8f6f1] dark:bg-[#0f172a] transition-colors duration-500" />

      <motion.div
        className="fixed top-[var(--safe-top)] left-0 right-0 h-1 bg-emerald-600 z-[60] origin-right"
        style={{ scaleX: scrollYProgress }}
      />

      <header className="sticky top-0 z-50 pt-[var(--safe-top)] backdrop-blur-xl bg-[var(--glass)] border-b border-[var(--glass-border)] shadow-[var(--glass-shadow)] transition-colors duration-300 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center gap-3 h-16 md:h-20 xl:hidden w-full">
            {themeButton}
            <Link
              to="/"
              className="flex min-w-0 items-center justify-center gap-2 flex-1"
              onClick={closeMenus}
            >
              <div className="shrink-0 p-2 bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-xl shadow-lg ring-1 ring-white/20">
                <Book className="w-5 h-5 text-gold-500" />
              </div>
              <span className="min-w-0 truncate text-lg font-bold tracking-tight font-serif flex items-baseline gap-1">
                <span className="text-emerald-950 dark:text-emerald-100 font-kufi">{t(lang, 'platform_name')}</span>
                <span className="text-gold-600 dark:text-gold-500 text-xl border-b-2 border-gold-400/30 font-kufi">{t(lang, 'platform_name_mid')}</span>
                <span className="text-emerald-900 dark:text-emerald-400 font-kufi">{t(lang, 'platform_name_last')}</span>
              </span>
            </Link>
            <button onClick={openSearch} aria-label="البحث في المنصة" className={`${iconButtonClass} ${pathname === '/graph' ? '' : 'hidden md:block'}`}>
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="p-2 text-gray-600 dark:text-gray-400 hover:text-emerald-600 transition-colors shrink-0"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          <div className="hidden xl:flex justify-between items-center gap-3 h-20">
            <Link
              to="/"
              className="flex min-w-0 items-center gap-1.5 sm:gap-2 group shrink-0"
              onClick={closeMenus}
            >
              <div className="shrink-0 p-1.5 sm:p-2.5 bg-gradient-to-br from-emerald-600 to-emerald-900 rounded-xl sm:rounded-2xl shadow-xl ring-1 ring-white/20 group-hover:scale-110 transition-transform duration-500">
                <Book className="w-5 h-5 sm:w-6 h-6 text-gold-400" />
              </div>
              <span className="min-w-0 truncate text-base lg:text-lg 2xl:text-2xl font-bold tracking-tight font-serif flex items-baseline gap-1 sm:gap-2">
                <span className="truncate text-emerald-950 dark:text-emerald-50 font-kufi">{t(lang, 'platform_name')}</span>
                <span className="truncate text-gold-600 dark:text-gold-500 text-lg lg:text-xl 2xl:text-3xl pb-1 border-b-2 2xl:border-b-4 border-gold-400/30 font-kufi group-hover:border-gold-500 transition-colors">{t(lang, 'platform_name_mid')}</span>
                <span className="text-emerald-900 dark:text-emerald-400 font-kufi">{t(lang, 'platform_name_last')}</span>
              </span>
            </Link>

            <nav className="flex gap-2 2xl:gap-4 items-center" aria-label="القائمة الرئيسية">
              {NAV_LINKS.map((link) => (
                <Link key={link.path} to={link.path} onClick={closeMenus} className={navItemClass(pathname === link.path)}>
                  <link.icon className="w-4 h-4" />
                  <span>{t(lang, link.name)}</span>
                  {pathname === link.path && <NavUnderline />}
                </Link>
              ))}
              {SECTION_GROUPS.map((group) => (
                <DesktopGroup key={group.title} group={group} pathname={pathname} isOpen={openGroup === group.title} setOpen={setOpenGroup} />
              ))}
              <Link to="/about" onClick={closeMenus} className={navItemClass(pathname === '/about')}>
                <User className="w-4 h-4" />
                <span>{t(lang, 'about')}</span>
                {pathname === '/about' && <NavUnderline />}
              </Link>
            </nav>

            <div className="shrink-0 flex items-center gap-1 2xl:gap-3">
              <button
                onClick={openSearch}
                title="البحث في المنصة (Ctrl+K)"
                className="flex items-center gap-2 h-10 px-4 rounded-full border border-sand-200 dark:border-white/15 text-sm font-medium text-gray-600 dark:text-gray-300 hover:border-gold-accent hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
              >
                <Search className="w-4 h-4" />
                بحث
              </button>
              <Link
                to="/bookmarks"
                onClick={closeMenus}
                className={`${iconButtonClass} ${pathname === '/bookmarks' ? '!text-gold-600 dark:!text-gold-400' : ''}`}
                title={t(lang, 'bookmarks')}
                aria-label={t(lang, 'bookmarks')}
              >
                <Bookmark className="w-5 h-5" />
              </Link>
              {themeButton}
            </div>
          </div>
        </div>
      </header>

      <main className={`${pathname === '/graph' ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-12'} relative animate-fade`}>
        {children}
      </main>

      {pathname === '/' && (
        <footer className="mt-12 pb-6 px-4 text-center text-sm font-serif text-gray-500 dark:text-gray-400">
          {lang === 'ar' ? 'هذا العمل خالص لوجه الله تعالى - صدقة جارية' : 'This work is for the sake of Allah - Sadaqah Jariyah'}
        </footer>
      )}

      {/* Phones: the main places within thumb reach. The graph needs the whole screen. */}
      {pathname !== '/graph' && (
        <>
          <div className="h-[calc(4rem+var(--safe-bottom))] md:hidden" />
          <nav aria-label="التنقل السريع" className="tab-bar md:hidden fixed bottom-0 inset-x-0 z-50 grid grid-cols-5 bg-white dark:bg-gray-900 border-t border-sand-200 dark:border-white/10 pb-[var(--safe-bottom)]">
            <TabItem to="/" icon={Home} label="الرئيسية" active={pathname === '/'} onClick={closeMenus} />
            <TabItem to="/surahs" icon={Library} label="السور" active={pathname.startsWith('/surahs')} onClick={closeMenus} />
            <TabItem icon={Search} label="بحث" onClick={openSearch} />
            <TabItem to="/bookmarks" icon={Bookmark} label="المحفوظات" active={pathname === '/bookmarks'} onClick={closeMenus} />
            <TabItem icon={LayoutGrid} label="الأقسام" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)} />
          </nav>
        </>
      )}

      <AnimatePresence>
        {mobileMenuOpen && (
          <Sheet onClose={closeMenus} label="كل الأقسام" className="sheet-plain max-w-3xl max-h-[85dvh] rounded-t-[2rem] md:rounded-[2rem] bg-white dark:bg-gray-900 shadow-2xl">
          <nav className="px-4 pb-6 md:pt-6 overflow-y-auto overscroll-contain" aria-label="كل الأقسام">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1">
              {NAV_LINKS.map((link) => (
                <MobileMenuLink key={link.path} to={link.path} icon={link.icon} active={pathname === link.path} onClick={closeMenus}>
                  {t(lang, link.name)}
                </MobileMenuLink>
              ))}
              <MobileMenuLink to="/bookmarks" icon={Bookmark} active={pathname === '/bookmarks'} onClick={closeMenus}>{t(lang, 'bookmarks')}</MobileMenuLink>
            </div>
            {SECTION_GROUPS.map((group) => (
              <div key={group.title} className="mt-3 pt-3 border-t border-sand-200/70 dark:border-white/10">
                <h2 className="!font-sans px-3 text-sm font-bold text-gold-700 dark:text-gold-400">{group.title}</h2>
                <div className="mt-1 grid grid-cols-2 md:grid-cols-4 gap-1">
                  {group.links.map((link) => (
                    <MobileMenuLink key={link.path} to={link.path} icon={link.icon} active={pathname === link.path} onClick={closeMenus}>
                      {link.name}
                    </MobileMenuLink>
                  ))}
                </div>
              </div>
            ))}
            <div className="mt-3 pt-3 border-t border-sand-200/70 dark:border-white/10">
              <MobileMenuLink to="/about" icon={User} active={pathname === '/about'} onClick={closeMenus}>{t(lang, 'about')}</MobileMenuLink>
            </div>
          </nav>
          </Sheet>
        )}
      </AnimatePresence>

      <Suspense fallback={null}>
        <AnimatePresence>{searchOpen && <SearchDialog onClose={closeSearch} />}</AnimatePresence>
      </Suspense>
    </div>
  );
};

export default AppLayout;
