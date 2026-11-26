import React, { useRef, useEffect, useState } from 'react';
import { Languages, HelpCircle, LogIn, LogOut } from 'lucide-react';
import { InterfaceLanguage } from '../types';
import { getTranslation } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';
import { useAuthActions } from '../contexts/AuthContext';

interface HeaderProps {
  currentView: 'read' | 'library' | 'vocabulary' | 'review' | 'progress' | 'about' | 'contact' | 'privacy' | 'terms';
  onNavigate: (view: 'read' | 'library' | 'vocabulary' | 'review' | 'progress' | 'about' | 'contact' | 'privacy' | 'terms') => void;
  uiLang: InterfaceLanguage;
  onOpenSettings: () => void;
  onOpenOnboarding?: () => void;
  dueCardsCount: number;
  isDistractionFree?: boolean;
  theme?: 'light' | 'dark' | 'sepia';
}

const TABS: Array<'read' | 'library' | 'vocabulary' | 'review' | 'progress' | 'about' | 'contact' | 'privacy' | 'terms'> = [
  'read',
  'library',
  'vocabulary',
  'review',
  'progress',
  'about',
  'contact',
  'privacy',
  'terms',
];

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  uiLang,
  onOpenSettings,
  onOpenOnboarding,
  dueCardsCount,
  isDistractionFree,
  theme = 'light',
}) => {
  const t = getTranslation(uiLang);
  const { user, signIn, signOut } = useAuthActions();
  const navRef = useRef<HTMLElement>(null);
  const activeTabRef = useRef<HTMLElement | null>(null);

  // Track scroll position to show gradient indicators if needed
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (navRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = navRef.current;
      setCanScrollLeft(scrollLeft > 6);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  // Auto-scroll the active tab into view horizontally when changed without shifting the window
  useEffect(() => {
    if (activeTabRef.current && navRef.current) {
      const nav = navRef.current;
      const tab = activeTabRef.current;
      const targetLeft = tab.offsetLeft - nav.offsetWidth / 2 + tab.offsetWidth / 2;
      nav.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
      const timer = setTimeout(checkScroll, 350);
      return () => clearTimeout(timer);
    }
  }, [currentView]);

  if (isDistractionFree && currentView === 'read') {
    return null;
  }

  // Smooth wheel scrolling: translate vertical mouse wheel into horizontal scroll over tabs
  const handleNavWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (navRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      navRef.current.scrollLeft += e.deltaY;
      checkScroll();
    }
  };

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!navRef.current) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - navRef.current.offsetLeft;
    scrollLeftRef.current = navRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !navRef.current) return;
    e.preventDefault();
    const x = e.pageX - navRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.5;
    navRef.current.scrollLeft = scrollLeftRef.current - walk;
    checkScroll();
  };

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false;
  };

  const headerBgClass =
    theme === 'sepia'
      ? 'bg-[#eae3d2] border-[#dfd5c0] text-[#2b2118]'
      : theme === 'dark'
      ? 'bg-slate-950/95 border-slate-800 text-slate-100'
      : 'bg-white/95 border-slate-200 text-slate-900';

  const brandTextClass =
    theme === 'sepia'
      ? 'text-[#2b2118] hover:text-amber-800'
      : theme === 'dark'
      ? 'text-slate-100 hover:text-amber-400'
      : 'text-slate-900 hover:text-amber-700';

  const activeTabClass =
    theme === 'sepia'
      ? 'font-bold text-[#2b2118] bg-[#dcd2be] underline decoration-amber-700 decoration-2 underline-offset-4'
      : theme === 'dark'
      ? 'font-semibold text-white bg-slate-800/90 underline decoration-amber-500 decoration-2 underline-offset-4'
      : 'font-semibold text-slate-950 bg-slate-100 underline decoration-amber-600 decoration-2 underline-offset-4';

  const inactiveTabClass =
    theme === 'sepia'
      ? 'text-[#5c4c3b] hover:text-[#2b2118] hover:bg-[#e4d9c3]'
      : theme === 'dark'
      ? 'text-slate-400 hover:text-white hover:bg-slate-900'
      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100';

  const fadeBgClass =
    theme === 'sepia'
      ? 'from-[#eae3d2]'
      : theme === 'dark'
      ? 'from-slate-950'
      : 'from-white';

  return (
    <header className={`shrink-0 sticky top-0 z-30 w-full flex items-center justify-between gap-2 sm:gap-6 border-b px-3 py-1.5 sm:px-6 sm:py-2 backdrop-blur-md select-none transition-colors ${headerBgClass}`}>
      {/* Zone 1: Wordmark with 3D Book Logo */}
      <div className="flex items-center gap-1.5 shrink-0">
        <a
          href={`/${uiLang}/`}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigate('read');
            }
          }}
          className={`group flex items-center gap-2 text-left font-serif text-base sm:text-lg font-bold tracking-tight transition-colors cursor-pointer ${brandTextClass}`}
          title="LingoTwice"
        >
          <img
            src="/assets/aistudio/file_000000004eec82468ea111a6735b2471_8524203a.png"
            alt="LingoTwice Logo"
            className="h-7 w-7 sm:h-8 sm:w-8 object-contain transition-transform duration-200 group-hover:scale-105 drop-shadow-xs"
          />
          <span className="whitespace-nowrap font-serif tracking-tight">LingoTwice</span>
        </a>
      </div>

      {/* Zone 2: Smooth Horizontally scrollable tabs */}
      <div className="flex-1 min-w-0 max-w-xl mx-auto relative overflow-hidden">
        {canScrollLeft && (
          <div
            className={`pointer-events-none absolute left-0 top-0 bottom-0 w-5 bg-gradient-to-r ${fadeBgClass} to-transparent z-10 transition-opacity`}
          />
        )}
        {canScrollRight && (
          <div
            className={`pointer-events-none absolute right-0 top-0 bottom-0 w-5 bg-gradient-to-l ${fadeBgClass} to-transparent z-10 transition-opacity`}
          />
        )}

        <nav
          ref={navRef}
          onScroll={checkScroll}
          onWheel={handleNavWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="flex items-center gap-1 sm:gap-3 text-xs sm:text-sm font-medium overflow-x-auto no-scrollbar touch-pan-x overscroll-x-contain py-1 px-1.5 cursor-grab active:cursor-grabbing select-none"
        >
          {TABS.map((tab) => {
            const isActive = currentView === tab;
            let tabLabel = t.navRead;
            if (tab === 'library') tabLabel = t.navLibrary;
            if (tab === 'vocabulary') tabLabel = t.navVocabulary;
            if (tab === 'review') tabLabel = t.navReview;
            if (tab === 'progress') tabLabel = t.navProgress;
            if (tab === 'about') tabLabel = t.navAbout || 'О нас';
            if (tab === 'contact') tabLabel = t.navContact || 'Контакты';
            if (tab === 'privacy') tabLabel = t.navPrivacy || 'Конфиденциальность';
            if (tab === 'terms') tabLabel = t.navTerms || 'Условия';

            const isStaticLink =
              tab === 'about' || tab === 'contact' || tab === 'privacy' || tab === 'terms';

            if (isStaticLink) {
              return (
                <a
                  key={tab}
                  ref={(el) => {
                    if (isActive) activeTabRef.current = el;
                  }}
                  href={`/${tab}.html`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onNavigate(tab);
                    }
                  }}
                  className={`relative px-2.5 py-1 rounded-md transition-all whitespace-nowrap shrink-0 text-xs sm:text-sm cursor-pointer ${
                    isActive ? activeTabClass : inactiveTabClass
                  }`}
                >
                  {tabLabel}
                </a>
              );
            }

            return (
              <button
                key={tab}
                ref={(el) => {
                  if (isActive) activeTabRef.current = el;
                }}
                onClick={() => onNavigate(tab)}
                className={`relative px-2.5 py-1 rounded-md transition-all whitespace-nowrap shrink-0 text-xs sm:text-sm cursor-pointer ${
                  isActive ? activeTabClass : inactiveTabClass
                }`}
              >
                {tabLabel}
                {tab === 'review' && dueCardsCount > 0 && (
                  <span className="ml-1 inline-block text-[10px] font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                    ({dueCardsCount})
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Zone 3: Actions (PWA, Help & Settings) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <PWAInstallButton uiLang={uiLang} theme={theme} />

        {onOpenOnboarding && (
          <button
            onClick={onOpenOnboarding}
            title={t.methodGuideTitle}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              theme === 'dark'
                ? 'border-slate-800 bg-slate-900 text-slate-300 hover:border-amber-500/50 hover:text-white'
                : theme === 'sepia'
                ? 'border-[#dfd5c0] bg-[#f4efe2] text-[#2b2118] hover:border-amber-600'
                : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span className="hidden sm:inline">{t.methodGuide}</span>
          </button>
        )}

        {user ? (
          <button
            onClick={() => signOut()}
            title={`${t.signedInAs} ${user.email || user.displayName || ''} (${t.signOut})`}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              theme === 'dark'
                ? 'border-slate-800 bg-slate-900 text-emerald-400 hover:bg-slate-800'
                : theme === 'sepia'
                ? 'border-[#dfd5c0] bg-[#f4efe2] text-emerald-800 hover:bg-[#eadebf]'
                : 'border-slate-200 bg-white text-emerald-700 hover:bg-slate-100'
            }`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline max-w-[90px] truncate">{user.displayName?.split(' ')[0] || t.signOut}</span>
          </button>
        ) : (
          <button
            onClick={() => signIn()}
            title={t.signInGoogle}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              theme === 'dark'
                ? 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
                : theme === 'sepia'
                ? 'border-[#dfd5c0] bg-[#f4efe2] text-[#2b2118] hover:bg-[#eadebf]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">{t.signInGoogle}</span>
          </button>
        )}

        <button
          onClick={onOpenSettings}
          title={t.navSettings}
          className={`flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
            theme === 'dark'
              ? 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white'
              : theme === 'sepia'
              ? 'border-[#dfd5c0] bg-[#f4efe2] text-[#2b2118] hover:bg-[#eadebf]'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Languages className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
