import React from 'react';
import { I18N } from '../data/i18n';
import { useGameStore } from '../state/useGameStore';
import { PixelTactileButton, TeakWoodFrame } from './PixelFrame';
import { GearPixelIcon, LanternPixelIcon, MoonPixelIcon } from './PixelIcons';

export type UiSoundCue = 'wood' | 'paper' | 'brass' | 'close';

interface TitleScreenProps {
  readonly onStartNew: () => void;
  readonly onContinue: () => void;
  readonly onOpenSettings: () => void;
  readonly onSoundCue?: (cue: UiSoundCue) => void;
}

const TITLE_EMBERS: readonly {
  readonly left: string;
  readonly delay: string;
  readonly duration: string;
  readonly size: number;
  readonly warm: boolean;
}[] = [
  { left: '14%', delay: '0s', duration: '4.4s', size: 3, warm: true },
  { left: '24%', delay: '1.1s', duration: '5.1s', size: 2, warm: false },
  { left: '34%', delay: '0.4s', duration: '3.9s', size: 4, warm: true },
  { left: '46%', delay: '2.2s', duration: '4.8s', size: 3, warm: true },
  { left: '56%', delay: '0.8s', duration: '5.3s', size: 2, warm: false },
  { left: '67%', delay: '1.7s', duration: '4.2s', size: 4, warm: true },
  { left: '78%', delay: '0.3s', duration: '4.7s', size: 3, warm: true },
  { left: '86%', delay: '2.5s', duration: '5.0s', size: 2, warm: false },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartNew,
  onContinue,
  onOpenSettings,
  onSoundCue,
}) => {
  const language = useGameStore((s) => s.settings.language);
  const hasSavedSession = useGameStore((s) => s.hasSavedSession);
  const setLanguage = useGameStore((s) => s.setLanguage);
  const t = I18N[language];

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between overflow-hidden p-4 sm:p-6 md:p-8 backdrop-blur-[1px] bg-gradient-to-b from-[#090814]/55 via-[#090814]/10 to-[#090814]/75">
      {/* Rising Warm Wok Embers & Steam Motes */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 overflow-hidden" aria-hidden="true">
        {TITLE_EMBERS.map((ember, idx) => (
          <span
            key={idx}
            style={{
              left: ember.left,
              bottom: '-8px',
              width: `${ember.size}px`,
              height: `${ember.size}px`,
              animationDelay: ember.delay,
              animationDuration: ember.duration,
            }}
            className={`absolute animate-wok-ember ${
              ember.warm
                ? 'bg-[#fbbf24] shadow-[0_0_6px_#f97316]'
                : 'bg-[#9ef4ff]/80 shadow-[0_0_5px_#35e8ff]'
            }`}
          />
        ))}
      </div>

      {/* Top Bar: Language Quick Switch & Settings Button */}
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <PixelTactileButton
            variant={language === 'th' ? 'amber' : 'wood'}
            onClick={() => {
              onSoundCue?.('brass');
              setLanguage('th');
            }}
            className="min-h-[40px] px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0"
          >
            {t.settings.thaiOption}
          </PixelTactileButton>
          <PixelTactileButton
            variant={language === 'en' ? 'cyan' : 'wood'}
            onClick={() => {
              onSoundCue?.('brass');
              setLanguage('en');
            }}
            className="min-h-[40px] px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0"
          >
            {t.settings.englishOption}
          </PixelTactileButton>
        </div>

        <PixelTactileButton
          variant="steel"
          onClick={() => {
            onSoundCue?.('wood');
            onOpenSettings();
          }}
          aria-label={t.settingsButton}
          className="group flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
        >
          <GearPixelIcon className="w-4 h-4 text-[#fbbf24] transition-transform duration-300 group-hover:rotate-90" />
          <span>{t.settingsButton}</span>
        </PixelTactileButton>
      </div>

      {/* Bespoke Animated 16-Bit Thai Diner Awning, Swaying Lanterns & Neon Signboard */}
      <div className="relative mx-auto w-full max-w-xl animate-pixel-float">
        {/* Striped Crimson & Cream Scalloped Street-Diner Awning */}
        <div
          className="relative mx-3 h-4 border-2 border-b-0 border-[#090814] shadow-[0_-2px_0_rgba(255,224,166,0.16)]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #8b2635 0px, #8b2635 18px, #e8d8b7 18px, #e8d8b7 36px)',
          }}
          aria-hidden="true"
        >
          <div className="h-1 w-full bg-white/15" />

          {/* Hanging Crimson Diner Lanterns on Left & Right Eaves */}
          <div className="pointer-events-none absolute top-3 -left-2 sm:-left-3 z-20 animate-lantern-sway">
            <LanternPixelIcon className="w-6 h-8 drop-shadow-[0_4px_6px_rgba(249,115,22,0.55)]" />
          </div>
          <div
            className="pointer-events-none absolute top-3 -right-2 sm:-right-3 z-20 animate-lantern-sway"
            style={{ animationDelay: '-1.8s' }}
          >
            <LanternPixelIcon className="w-6 h-8 drop-shadow-[0_4px_6px_rgba(249,115,22,0.55)]" />
          </div>
        </div>

        <TeakWoodFrame variant="brass" className="p-5 sm:p-8 text-center">
          {/* Illuminated Dual-Neon Sign Plaque */}
          <div className="animate-neon-pulse mx-auto max-w-md border-2 border-[#35e8ff]/75 bg-[#0e0b1d]/95 px-4 py-4 sm:px-6 sm:py-5">
            <div className="font-body-th inline-flex items-center gap-2 text-[#fde68a] text-xs sm:text-sm font-semibold tracking-wide mb-2.5 pixel-text-shadow-sm">
              <MoonPixelIcon className="w-4 h-4 text-[#fbbf24] shrink-0" />
              <span>{t.phaseTag}</span>
            </div>

            <h1 className="font-display animate-neon-flicker text-2xl sm:text-4xl tracking-[0.12em] text-[#fff4d2] leading-snug">
              {t.gameTitle}
            </h1>

            <div className="mx-auto mt-3 mb-2.5 h-[2px] w-48 bg-gradient-to-r from-[#ff3b8b] via-[#fbbf24] to-[#35e8ff]" />

            <p className="font-th-display text-xl sm:text-3xl font-normal text-[#9ef4ff] pixel-text-shadow">
              {t.gameSubtitle}
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <PixelTactileButton
              variant="amber"
              onClick={onStartNew}
              className="animate-slide-up-1 animate-cta-ambient min-h-[48px] px-7 py-3 text-sm sm:text-base whitespace-nowrap"
            >
              {t.startNewNight}
            </PixelTactileButton>

            {hasSavedSession && (
              <PixelTactileButton
                variant="cyan"
                onClick={onContinue}
                className="animate-slide-up-2 min-h-[48px] px-7 py-3 text-sm sm:text-base whitespace-nowrap"
              >
                {t.continueNight}
              </PixelTactileButton>
            )}
          </div>
        </TeakWoodFrame>
      </div>

      {/* Quiet Footer Control Line */}
      <div className="animate-slide-up-3 font-body-th relative text-center text-xs text-[#e2dcf2] pixel-text-shadow-sm">
        <span>{t.settings.moveHint}</span>
        <span className="mx-2 text-[#8b7fb8]" aria-hidden="true">
          /
        </span>
        <span>{t.settings.interactHint}</span>
      </div>
    </div>
  );
};


