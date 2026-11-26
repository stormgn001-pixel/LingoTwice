import React, { useState, useEffect, useMemo } from 'react';
import {
  Volume2,
  Square,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Globe,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  BookOpen,
  Plus,
} from 'lucide-react';
import { InterfaceLanguage } from '../types';
import { ONBOARDING_DATA } from '../constants/onboardingData';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { getTranslation } from '../i18n/translations';
import { speechService, SpeechState } from '../services/speech';
import onboardingHeroImg from '../assets/images/onboarding_bilingual_reading_1795041376713.jpg';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLang: InterfaceLanguage;
  targetLang?: string;
  theme?: 'light' | 'dark' | 'sepia';
  onSelectLanguage?: (lang: InterfaceLanguage) => void;
  onSelectTargetLanguage?: (lang: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  uiLang,
  targetLang = uiLang === 'ru' ? 'en' : 'ru',
  theme = 'light',
  onSelectLanguage,
  onSelectTargetLanguage,
}) => {
  const [step, setStep] = useState(0);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isSyncedHighlight, setIsSyncedHighlight] = useState(true);
  const [previewMode, setPreviewMode] = useState<'parallel' | 'immersion'>('parallel');
  const [isImmersionRevealed, setIsImmersionRevealed] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [isDemoWordSaved, setIsDemoWordSaved] = useState(false);
  const [speechState, setSpeechState] = useState<SpeechState>({
    isPlaying: false,
    isPaused: false,
    currentText: null,
    currentLang: null,
    error: null,
  });

  const locale = ONBOARDING_DATA[uiLang] || ONBOARDING_DATA.ru;
  const t = getTranslation(uiLang);
  const isRtl = uiLang === 'ar' || uiLang === 'he';
  const learningDemoLang = uiLang === 'en' ? 'ru' : 'en';

  useEffect(() => {
    const unsubscribe = speechService.subscribe(setSpeechState);
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setShowLangMenu(false);
      setPreviewMode('parallel');
      setIsImmersionRevealed(false);
      setSelectedWord(null);
      setIsDemoWordSaved(false);
    } else {
      speechService.stop();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleFinish();
      } else if (e.key === 'ArrowRight' && !isRtl) {
        setStep((prev) => Math.min(2, prev + 1));
      } else if (e.key === 'ArrowLeft' && !isRtl) {
        setStep((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isRtl]);

  // Reset per-step interactive preview when switching UI language
  useEffect(() => {
    setSelectedWord(null);
    setIsDemoWordSaved(false);
    setIsImmersionRevealed(false);
  }, [uiLang]);

  const currentStepContent = useMemo(() => {
    if (step === 0) return locale.step1;
    if (step === 1) return locale.step2;
    return locale.step3;
  }, [step, locale]);

  const step3Tokens = useMemo(() => {
    const sentence = locale.step3.targetSentence;
    return sentence.split(/(\s+)/);
  }, [locale.step3.targetSentence]);

  if (!isOpen) return null;

  const handleFinish = () => {
    speechService.stop();
    try {
      localStorage.setItem('lingotwice_onboarded_v1', 'true');
    } catch {}
    onClose();
  };

  const handleLangChange = (code: InterfaceLanguage) => {
    speechService.stop();
    if (onSelectLanguage) {
      onSelectLanguage(code);
    }
    setShowLangMenu(false);
  };

  const handleSpeakToggle = (text: string, langCode: string) => {
    const cleaned = text.replace(/^[«"„]|[»"”]$/g, '').trim();
    if (speechState.isPlaying && speechState.currentText === cleaned) {
      speechService.stop();
    } else {
      speechService.speak(cleaned, langCode);
    }
  };

  const currentLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === uiLang) || SUPPORTED_LANGUAGES[0];

  const isSepia = theme === 'sepia';
  const modalSurfaceClass = isSepia
    ? 'bg-[#fcfaf4] border-[#dfd5c0] text-[#2b2118]'
    : 'bg-white border-slate-200 text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100';

  const cardSurfaceClass = isSepia
    ? 'bg-[#f4efe2] border-[#dfd5c0]'
    : 'bg-slate-50 border-slate-200/90 dark:bg-slate-800/50 dark:border-slate-800';

  const hairlineBorderClass = isSepia
    ? 'border-[#e4dac5]'
    : 'border-slate-200/80 dark:border-slate-800';

  const mutedTextClass = isSepia
    ? 'text-[#6c5b49]'
    : 'text-slate-600 dark:text-slate-300';

  const stageItems = [
    { index: '01', label: locale.step1.subtitle },
    { index: '02', label: locale.step2.subtitle },
    { index: '03', label: locale.step3.subtitle },
  ];

  const activeWordDisplay = selectedWord || locale.step3.wordCard.word;
  const isFeaturedWordSelected =
    !selectedWord ||
    selectedWord.toLowerCase().includes(locale.step3.wordCard.word.toLowerCase().split(' ')[0]);

  const nativeCleanText = locale.step1.nativeSentence.replace(/^[«"„]|[»"”]$/g, '').trim();
  const targetCleanText = locale.step2.targetSentence.replace(/^[«"„]|[»"”]$/g, '').trim();
  const isPlayingNative = speechState.isPlaying && speechState.currentText === nativeCleanText;
  const isPlayingTarget = speechState.isPlaying && speechState.currentText === targetCleanText;
  const isPlayingWord =
    speechState.isPlaying && speechState.currentText === activeWordDisplay.trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/75 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none"
      dir={isRtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-heading"
    >
      <div
        className={`relative w-full max-w-4xl rounded-2xl border shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 max-h-[92vh] ${modalSurfaceClass}`}
      >
        {/* Left Zone: Editorial Photography & 3-Stage Index */}
        <div className="lg:col-span-5 relative min-h-[140px] sm:min-h-[170px] lg:min-h-[560px] flex flex-col justify-between overflow-hidden bg-slate-900">
          {!imgError ? (
            <img
              src={onboardingHeroImg}
              alt="LingoTwice parallel reading books"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-reduce:transition-none ${
                step === 0 ? 'scale-100' : step === 1 ? 'scale-103' : 'scale-105'
              }`}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-amber-950 flex items-center justify-center">
              <BookOpen className="h-16 w-16 text-amber-500/30" />
            </div>
          )}

          {/* Measured contrast scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/35" />

          {/* Top Brand Lockup */}
          <div className="relative z-10 flex items-center justify-between p-4 sm:p-6">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/file_000000004eec82468ea111a6735b2471_8524203a.png"
                alt="LingoTwice"
                className="h-7 w-7 object-contain drop-shadow-sm"
              />
              <span className="font-serif text-base font-bold tracking-tight text-white whitespace-nowrap">
                LingoTwice
              </span>
            </div>
          </div>

          {/* Bottom Editorial Roadmap */}
          <div className="relative z-10 p-4 sm:p-6 pt-0 space-y-4">
            <p className="font-serif text-sm sm:text-base text-white/95 leading-snug max-w-xs">
              {t.tagline}
            </p>

            <div className="hidden lg:block border-t border-white/15 pt-3 space-y-1">
              {stageItems.map((item, idx) => {
                const isActive = idx === step;
                return (
                  <button
                    key={item.index}
                    type="button"
                    onClick={() => setStep(idx)}
                    className={`w-full flex items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                      isActive
                        ? 'bg-white/12 text-white'
                        : 'text-white/60 hover:text-white/90 hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs tabular-nums font-semibold ${
                        isActive ? 'text-amber-400' : 'text-white/45'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className="text-xs font-medium leading-snug line-clamp-1">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Zone: Interactive Simulation & Controls */}
        <div className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-7 overflow-y-auto reader-scrollbar">
          {/* Top Bar: Stepper + Language Switcher + Close */}
          <div className={`flex items-center justify-between gap-2 pb-4 border-b ${hairlineBorderClass}`}>
            {/* Interactive Stepper */}
            <div
              className={`inline-flex items-center gap-1 rounded-lg p-1 border ${
                isSepia
                  ? 'bg-[#f4efe2] border-[#dfd5c0]'
                  : 'bg-slate-100 border-slate-200/80 dark:bg-slate-800/80 dark:border-slate-700/80'
              }`}
              role="tablist"
              aria-label="Onboarding steps"
            >
              {stageItems.map((item, idx) => {
                const isActive = idx === step;
                return (
                  <button
                    key={item.index}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setStep(idx)}
                    className={`px-3 py-1.5 rounded-md font-mono text-xs tabular-nums font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500 ${
                      isActive
                        ? isSepia
                          ? 'bg-[#fcfaf4] text-[#2b2118] shadow-xs'
                          : 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {item.index}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Language Switcher Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowLangMenu((prev) => !prev)}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500 ${
                    isSepia
                      ? 'border-[#dfd5c0] bg-[#f4efe2] text-[#2b2118] hover:bg-[#eae3d2]'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                  title={locale.switchLang}
                >
                  <span>{currentLangMeta.flag}</span>
                  <span className="hidden sm:inline">{currentLangMeta.nativeName}</span>
                  <Globe className="h-3.5 w-3.5 text-slate-400 sm:hidden" />
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {showLangMenu && (
                  <div
                    className={`absolute ${
                      isRtl ? 'left-0' : 'right-0'
                    } top-full mt-1.5 z-50 w-52 max-h-64 overflow-y-auto rounded-xl border p-1 shadow-xl reader-scrollbar ${
                      isSepia
                        ? 'border-[#dfd5c0] bg-[#fcfaf4]'
                        : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                    }`}
                  >
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
                      {locale.switchLang}
                    </div>
                    {SUPPORTED_LANGUAGES.map((meta) => (
                      <button
                        key={meta.code}
                        type="button"
                        onClick={() => handleLangChange(meta.code as InterfaceLanguage)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-left transition-colors cursor-pointer ${
                          uiLang === meta.code
                            ? 'bg-amber-500/15 font-semibold text-amber-700 dark:text-amber-400'
                            : isSepia
                            ? 'text-[#2b2118] hover:bg-[#f4efe2]'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{meta.flag}</span>
                          <span>{meta.nativeName}</span>
                        </span>
                        {uiLang === meta.code && <Check className="h-3.5 w-3.5 text-amber-600" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={handleFinish}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
                aria-label={locale.skip}
                title={locale.skip}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Stage Body */}
          <div className="flex-1 flex flex-col justify-center py-5">
            {/* Unboxed Step Eyebrow */}
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
              <span>{currentStepContent.badge}</span>
            </div>

            <h2
              id="onboarding-heading"
              className="mt-2 font-serif text-xl sm:text-2xl font-bold leading-snug text-balance"
            >
              {currentStepContent.title}
            </h2>

            <p className={`mt-2.5 text-xs sm:text-sm leading-relaxed ${mutedTextClass}`}>
              {currentStepContent.description}
            </p>

            {/* Interactive Simulation Stage */}
            <div className="mt-5">
              {/* STEP 0: Comprehension First + Language Pair Picker */}
              {step === 0 && (
                <div className="space-y-4">
                  <div className={`rounded-xl border p-4 transition-colors ${cardSurfaceClass}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-amber-700 dark:text-amber-400">
                          {locale.step1.nativeLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{currentLangMeta.flag} {uiLang.toUpperCase()}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSpeakToggle(locale.step1.nativeSentence, uiLang)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500 ${
                          isPlayingNative
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : isSepia
                            ? 'border-[#d6cab2] bg-[#fcfaf4] text-[#2b2118] hover:border-amber-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        {isPlayingNative ? (
                          <Square className="h-3 w-3 fill-current" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                        )}
                        <span>{t.listenSource || 'Listen'}</span>
                      </button>
                    </div>

                    <p className="mt-3 font-serif text-base sm:text-[17px] leading-relaxed">
                      {locale.step1.nativeSentence}
                    </p>
                  </div>

                  {/* Quick Language Pair Selection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                        {t.uiLanguage}
                      </span>
                      <select
                        value={uiLang}
                        onChange={(e) => handleLangChange(e.target.value as InterfaceLanguage)}
                        className={`w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                          isSepia
                            ? 'border-[#dfd5c0] bg-[#f4efe2] text-[#2b2118]'
                            : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {SUPPORTED_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.flag} {l.nativeName}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                        {t.targetLangLabel}
                      </span>
                      <select
                        value={targetLang}
                        onChange={(e) => onSelectTargetLanguage?.(e.target.value)}
                        className={`w-full min-h-[40px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                          isSepia
                            ? 'border-[#dfd5c0] bg-[#f4efe2] text-[#2b2118]'
                            : 'border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {SUPPORTED_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>
                            {l.flag} {l.nativeName} ({l.name})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 1: Parallel Semantic Alignment Sandbox */}
              {step === 1 && (
                <div className="space-y-3">
                  {/* Mode Toggle */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{locale.step2.nativeLabel}</span>
                      <span aria-hidden="true">/</span>
                      <span>{locale.step2.targetLabel}</span>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1 rounded-lg p-1 border ${
                        isSepia
                          ? 'bg-[#f4efe2] border-[#dfd5c0]'
                          : 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewMode('parallel');
                          setIsImmersionRevealed(false);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          previewMode === 'parallel'
                            ? isSepia
                              ? 'bg-[#fcfaf4] text-[#2b2118] shadow-xs font-semibold'
                              : 'bg-white text-slate-900 shadow-xs font-semibold dark:bg-slate-900 dark:text-white'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {locale.parallelBadge || t.modeParallel}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewMode('immersion')}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          previewMode === 'immersion'
                            ? isSepia
                              ? 'bg-[#fcfaf4] text-[#2b2118] shadow-xs font-semibold'
                              : 'bg-white text-slate-900 shadow-xs font-semibold dark:bg-slate-900 dark:text-white'
                            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                        }`}
                      >
                        {t.modeImmersion}
                      </button>
                    </div>
                  </div>

                  {/* Synchronized Sentence Pair */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Native Sentence */}
                    <div
                      onClick={() => setIsSyncedHighlight((v) => !v)}
                      className={`text-left rounded-xl border p-3.5 transition-all duration-150 cursor-pointer ${
                        isSyncedHighlight
                          ? isSepia
                            ? 'border-amber-600/60 bg-amber-500/10'
                            : 'border-amber-500/50 bg-amber-50/70 dark:bg-amber-950/25 dark:border-amber-500/40'
                          : cardSurfaceClass
                      }`}
                    >
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {locale.step2.nativeLabel}
                      </div>
                      {previewMode === 'immersion' && !isImmersionRevealed ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsImmersionRevealed(true);
                          }}
                          className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0" />
                          <span>{t.revealTranslation}</span>
                        </button>
                      ) : (
                        <p className="mt-2 font-serif text-sm leading-relaxed">
                          {locale.step2.nativeSentence}
                        </p>
                      )}
                    </div>

                    {/* Target Sentence */}
                    <div
                      onClick={() => setIsSyncedHighlight((v) => !v)}
                      className={`rounded-xl border p-3.5 transition-all duration-150 cursor-pointer ${
                        isSyncedHighlight
                          ? isSepia
                            ? 'border-amber-600/60 bg-amber-500/10'
                            : 'border-amber-500/50 bg-amber-50/70 dark:bg-amber-950/25 dark:border-amber-500/40'
                          : cardSurfaceClass
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                          {locale.step2.targetLabel}
                        </span>
                        <div className="flex items-center gap-1">
                          {previewMode === 'immersion' && isImmersionRevealed && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsImmersionRevealed(false);
                              }}
                              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                              title={t.hideTranslation}
                            >
                              <EyeOff className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSpeakToggle(locale.step2.targetSentence, learningDemoLang);
                            }}
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                              isPlayingTarget
                                ? 'border-amber-600 bg-amber-600 text-white'
                                : isSepia
                                ? 'border-[#d6cab2] bg-[#fcfaf4] text-[#2b2118] hover:border-amber-600'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                            }`}
                            title={t.listenTarget}
                          >
                            {isPlayingTarget ? (
                              <Square className="h-3 w-3 fill-current" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                            )}
                          </button>
                        </div>
                      </div>
                      <p className="mt-2 font-serif text-sm leading-relaxed font-medium">
                        {locale.step2.targetSentence}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Interactive Word Lookup & SRS Card */}
              {step === 2 && (
                <div className="space-y-3">
                  {/* Clickable Word Sentence */}
                  <div className={`rounded-xl border p-3.5 ${cardSurfaceClass}`}>
                    <p className="font-serif text-sm sm:text-[15px] leading-relaxed">
                      {step3Tokens.map((token, idx) => {
                        if (/^\s+$/.test(token)) return <span key={idx}>{token}</span>;
                        const cleanToken = token.replace(/[«»"”„.,!?;:]/g, '');
                        const featuredTokens = locale.step3.wordCard.word.toLowerCase().split(/\s+/);
                        const isFeatured = featuredTokens.includes(cleanToken.toLowerCase());
                        const isSelected =
                          selectedWord?.toLowerCase() === cleanToken.toLowerCase() ||
                          (!selectedWord && isFeatured);

                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              if (!cleanToken) return;
                              setSelectedWord(isFeatured ? locale.step3.wordCard.word : cleanToken);
                              speechService.speak(cleanToken, learningDemoLang);
                            }}
                            className={`inline rounded px-0.5 transition-colors duration-150 cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/20 text-amber-900 dark:text-amber-200 underline decoration-amber-600 decoration-2 underline-offset-4 font-semibold'
                                : 'hover:bg-amber-500/10 underline decoration-dotted decoration-slate-400/60 underline-offset-4'
                            }`}
                          >
                            {token}
                          </button>
                        );
                      })}
                    </p>
                  </div>

                  {/* Interactive Vocabulary Card Preview */}
                  <div
                    className={`rounded-xl border p-4 transition-colors ${
                      isSepia
                        ? 'border-[#d6cab2] bg-[#f4efe2]'
                        : 'border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-serif text-lg font-bold">
                          {activeWordDisplay}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSpeakToggle(activeWordDisplay, learningDemoLang)}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                            isPlayingWord
                              ? 'border-amber-600 bg-amber-600 text-white'
                              : isSepia
                              ? 'border-[#d6cab2] bg-[#fcfaf4] text-[#2b2118] hover:border-amber-600'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                          }`}
                          title={t.listenTarget}
                        >
                          {isPlayingWord ? (
                            <Square className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Volume2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                          )}
                        </button>
                      </div>

                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {locale.step3.wordCard.tag}
                      </span>
                    </div>

                    <p className={`mt-2 text-xs sm:text-sm ${mutedTextClass}`}>
                      {isFeaturedWordSelected
                        ? locale.step3.wordCard.translation
                        : locale.step3.nativeSentence}
                    </p>

                    <div className={`mt-3.5 pt-3 border-t flex items-center justify-between gap-3 flex-wrap ${hairlineBorderClass}`}>
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{locale.step3.wordCard.srsNotice.replace(/^✓\s*/, '')}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsDemoWordSaved((prev) => !prev)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          isDemoWordSaved
                            ? 'bg-emerald-600 text-white'
                            : isSepia
                            ? 'border border-[#d6cab2] bg-[#fcfaf4] text-[#2b2118] hover:border-amber-600'
                            : 'border border-slate-200 bg-slate-50 text-slate-800 hover:border-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {isDemoWordSaved ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>{t.savedInVocabulary}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>{t.addToVocabulary}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Navigation Controls */}
          <div className={`pt-4 border-t flex items-center justify-between gap-3 ${hairlineBorderClass}`}>
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  speechService.stop();
                  setStep((s) => Math.max(0, s - 1));
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  isSepia
                    ? 'text-[#5c4c3b] hover:bg-[#f4efe2]'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <ArrowLeft className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                <span>{locale.back}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="px-2 py-2.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {locale.skip}
              </button>
            )}

            {step < 2 ? (
              <button
                type="button"
                onClick={() => {
                  speechService.stop();
                  setStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-amber-700 shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500"
              >
                <span>{locale.next}</span>
                <ArrowRight className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-amber-700 shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-500"
              >
                <span>{locale.startReading}</span>
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
