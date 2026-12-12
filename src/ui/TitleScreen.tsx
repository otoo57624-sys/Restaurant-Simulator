import React from 'react';
import { I18N } from '../data/i18n';
import { useGameStore } from '../state/useGameStore';
import { PixelTactileButton, TeakWoodFrame } from './PixelFrame';
import { GearPixelIcon, MoonPixelIcon } from './PixelIcons';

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
    <div className="relative absolute inset-0 z-10 flex flex-col justify-between overflow-hidden p-4 sm:p-6 md:p-8 bg-gradient-to-b from-[#090814]/55 via-transparent to-[#090814]/75">
      {/* Subtle Rising Warm Wok Embers & Steam Motes */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 overflow-hidden" aria-hidden="true">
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

      {/* Top Bar: Language Quick Switch & Persistent Settings Button */}
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <PixelTactileButton
            variant={language === 'th' ? 'amber' : 'wood'}
            onClick={() => {
              onSoundCue?.('brass');
              setLanguage('th');
            }}
            className="min-h-[40px] px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
          >
            {t.settings.thaiOption}
          </PixelTactileButton>
          <PixelTactileButton
            variant={language === 'en' ? 'cyan' : 'wood'}
            onClick={() => {
              onSoundCue?.('brass');
              setLanguage('en');
            }}
            className="min-h-[40px] px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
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
          className="flex items-center gap-2 min-h-[42px] px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
        >
          <GearPixelIcon className="w-4 h-4 text-[#fbbf24]" />
          <span>{t.settingsButton}</span>
        </PixelTactileButton>
      </div>

      {/* Bespoke Animated 16-Bit Thai Diner Awning & Glowing Neon Signboard */}
      <div className="relative mx-auto w-full max-w-xl animate-pixel-float">
        {/* Striped Crimson & Cream Scalloped Street-Diner Awning */}
        <div
          className="mx-3 h-4 border-2 border-b-0 border-[#090814] shadow-[0_-2px_0_rgba(255,224,166,0.16)]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, #8b2635 0px, #8b2635 18px, #e8d8b7 18px, #e8d8b7 36px)',
          }}
          aria-hidden="true"
        >
          <div className="h-1 w-full bg-white/15" />
        </div>

        <TeakWoodFrame variant="brass" className="p-6 sm:p-8 text-center">
          {/* Illuminated Dual-Neon Sign Plaque */}
          <div className="animate-neon-pulse mx-auto max-w-md border-2 border-[#35e8ff]/75 bg-[#0e0b1d]/95 px-4 py-4 sm:px-6 sm:py-5">
            <div className="inline-flex items-center gap-2 text-[#fde68a] text-xs sm:text-sm font-semibold tracking-wide mb-2">
              <MoonPixelIcon className="w-4 h-4 text-[#fbbf24]" />
              <span>{t.phaseTag}</span>
            </div>

            <h1 className="font-pixel-display text-3xl sm:text-5xl font-bold tracking-[0.14em] text-[#fff4d2] drop-shadow-[0_3px_0_#ff3b8b]">
              {t.gameTitle}
            </h1>

            <div className="mx-auto mt-2.5 mb-2 h-[2px] w-44 bg-gradient-to-r from-[#ff3b8b] via-[#fbbf24] to-[#35e8ff]" />

            <p className="text-lg sm:text-2xl font-semibold text-[#9ef4ff] drop-shadow-[0_2px_0_#0f2433]">
              {t.gameSubtitle}
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <PixelTactileButton
              variant="amber"
              onClick={onStartNew}
              className="min-h-[46px] px-6 py-3 text-sm sm:text-base whitespace-nowrap"
            >
              {t.startNewNight}
            </PixelTactileButton>

            {hasSavedSession && (
              <PixelTactileButton
                variant="cyan"
                onClick={onContinue}
                className="min-h-[46px] px-6 py-3 text-sm sm:text-base whitespace-nowrap"
              >
                {t.continueNight}
              </PixelTactileButton>
            )}
          </div>
        </TeakWoodFrame>
      </div>

      {/* Quiet Footer Control Line */}
      <div className="relative text-center text-xs text-[#d6d0eb] drop-shadow-[0_1px_2px_rgba(9,8,20,0.95)]">
        <span>{t.settings.moveHint}</span>
        <span className="mx-2 text-[#73689c]" aria-hidden="true">
          /
        </span>
        <span>{t.settings.interactHint}</span>
      </div>
    </div>
  );
};

