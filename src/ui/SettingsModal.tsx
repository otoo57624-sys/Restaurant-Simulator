import React, { useEffect, useRef, useState } from 'react';
import { I18N } from '../data/i18n';
import { useGameStore } from '../state/useGameStore';
import { PixelTactileButton, TeakWoodFrame } from './PixelFrame';
import { ClosePixelIcon, GearPixelIcon, SoundPixelIcon } from './PixelIcons';
import { UiSoundCue } from './TitleScreen';

interface SettingsModalProps {
  readonly onClose: () => void;
  readonly onBackToTitle?: () => void;
  readonly onSoundCue?: (cue: UiSoundCue) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  onBackToTitle,
  onSoundCue,
}) => {
  const scene = useGameStore((s) => s.scene);
  const settings = useGameStore((s) => s.settings);
  const setLanguage = useGameStore((s) => s.setLanguage);
  const setAutoScale = useGameStore((s) => s.setAutoScale);
  const setViewportScale = useGameStore((s) => s.setViewportScale);
  const updateAudioVolume = useGameStore((s) => s.updateAudioVolume);
  const toggleAudioMute = useGameStore((s) => s.toggleAudioMute);

  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    if (closing) {
      return;
    }
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      onClose();
    }, 130);
  };

  const t = I18N[settings.language];
  const scalePercent = Math.round(settings.viewportScale * 100);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#06050e]/82 overflow-y-auto transition-opacity duration-150 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={t.settings.title}
      onClick={handleClose}
    >
      <div className="w-full max-w-lg my-auto" onClick={(e) => e.stopPropagation()}>
        <TeakWoodFrame variant="brass" closing={closing} className="p-4 sm:p-5 text-[#f5efe6]">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-[#78492a] pb-2.5">
            <div className="flex items-center gap-2.5">
              <GearPixelIcon className="w-4 h-4 text-[#fbbf24]" />
              <h2 className="font-th-display text-lg sm:text-xl text-[#fff3c4] pixel-text-shadow-sm">
                {t.settings.title}
              </h2>
            </div>

            <PixelTactileButton
              variant="wood"
              onClick={handleClose}
              aria-label={t.settings.close}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <ClosePixelIcon className="w-4 h-4" />
            </PixelTactileButton>
          </div>

          {/* Body — compact zero-scroll layout */}
          <div className="font-body-th mt-3.5 space-y-3.5 text-xs sm:text-sm">
            {/* Language Row */}
            <div className="flex items-center justify-between gap-3 px-1.5 py-1 transition-colors hover:bg-[#3a2217]/55">
              <span className="font-semibold text-[#f5e7cf]">
                {t.settings.languageLabel}
              </span>
              <div className="flex items-center gap-1.5">
                <PixelTactileButton
                  variant={settings.language === 'th' ? 'amber' : 'wood'}
                  onClick={() => {
                    onSoundCue?.('brass');
                    setLanguage('th');
                  }}
                  className="min-h-[36px] px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  {t.settings.thaiOption}
                </PixelTactileButton>
                <PixelTactileButton
                  variant={settings.language === 'en' ? 'cyan' : 'wood'}
                  onClick={() => {
                    onSoundCue?.('brass');
                    setLanguage('en');
                  }}
                  className="min-h-[36px] px-3 py-1.5 text-xs whitespace-nowrap"
                >
                  {t.settings.englishOption}
                </PixelTactileButton>
              </div>
            </div>

            {/* Viewport Scale Row (Auto + 50%..150% Slider) */}
            <div className="border-t border-[#4a2c1d] pt-3 space-y-2 px-1.5 py-1 transition-colors hover:bg-[#3a2217]/40">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#f5e7cf]">
                  {t.settings.viewportScaleLabel}
                </span>
                <PixelTactileButton
                  variant={settings.autoScale ? 'cyan' : 'wood'}
                  onClick={() => {
                    onSoundCue?.('brass');
                    setAutoScale(!settings.autoScale);
                  }}
                  className="min-h-[34px] px-3 py-1 text-xs whitespace-nowrap"
                >
                  {settings.autoScale
                    ? t.settings.autoModeLabel
                    : t.settings.autoModeActive}
                </PixelTactileButton>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={50}
                  max={150}
                  step={5}
                  value={scalePercent}
                  onChange={(e) => setViewportScale(Number(e.target.value) / 100)}
                  aria-label={t.settings.viewportScaleLabel}
                  className="pixel-range flex-1"
                />
                <span className="font-pixel-num min-w-[86px] text-right text-xs font-bold text-[#fde68a] whitespace-nowrap">
                  {t.settings.scaleValueLabel(scalePercent)}
                </span>
              </div>
            </div>

            {/* Audio Sliders (Master, Music, SFX) */}
            <div className="border-t border-[#4a2c1d] pt-3 space-y-2 px-1.5">
              <div className="font-semibold text-[#f5e7cf]">
                {t.settings.audioTitle}
              </div>

              {(
                [
                  {
                    key: 'master' as const,
                    muteKey: 'masterMuted' as const,
                    label: t.settings.masterVolume,
                    val: settings.audio.master,
                    muted: settings.audio.masterMuted,
                  },
                  {
                    key: 'music' as const,
                    muteKey: 'musicMuted' as const,
                    label: t.settings.musicVolume,
                    val: settings.audio.music,
                    muted: settings.audio.musicMuted,
                  },
                  {
                    key: 'sfx' as const,
                    muteKey: 'sfxMuted' as const,
                    label: t.settings.sfxVolume,
                    val: settings.audio.sfx,
                    muted: settings.audio.sfxMuted,
                  },
                ] as const
              ).map((row) => {
                const pct = Math.round(row.val * 100);
                return (
                  <div
                    key={row.key}
                    className="grid grid-cols-[120px_1fr_auto] items-center gap-2"
                  >
                    <span className="text-xs text-[#e2cba8] truncate">{row.label}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={pct}
                      onChange={(e) =>
                        updateAudioVolume(row.key, Number(e.target.value) / 100)
                      }
                      aria-label={row.label}
                      className="pixel-range w-full"
                    />
                    <PixelTactileButton
                      variant={row.muted ? 'crimson' : 'wood'}
                      onClick={() => {
                        onSoundCue?.('brass');
                        toggleAudioMute(row.muteKey);
                      }}
                      aria-label={
                        row.muted ? t.settings.unmuteLabel : t.settings.muteLabel
                      }
                      className="min-w-[36px] min-h-[34px] flex items-center justify-center"
                    >
                      <SoundPixelIcon className="w-3.5 h-3.5" muted={row.muted} />
                    </PixelTactileButton>
                  </div>
                );
              })}
            </div>

            {/* Control Hints */}
            <div className="border-t border-[#4a2c1d] pt-3">
              <div className="font-semibold text-[#f5e7cf] mb-1.5">
                {t.settings.controlsTitle}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] sm:text-xs text-[#d6be9b]">
                <span>{t.settings.moveHint}</span>
                <span>{t.settings.interactHint}</span>
                <span>{t.settings.quickHint}</span>
                <span>{t.settings.settingsHint}</span>
                <span className="sm:col-span-2 text-[#9ef4ff]">
                  {t.settings.touchHint}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-4 pt-3 border-t-2 border-[#4a2c1d] flex items-center justify-between gap-2">
            {scene === 'DINER_SCENE' && onBackToTitle ? (
              <PixelTactileButton
                variant="crimson"
                onClick={onBackToTitle}
                className="min-h-[42px] px-4 py-1.5 text-xs whitespace-nowrap"
              >
                {t.backToTitle}
              </PixelTactileButton>
            ) : (
              <div />
            )}

            <PixelTactileButton
              variant="amber"
              onClick={handleClose}
              className="min-h-[42px] px-5 py-1.5 text-xs whitespace-nowrap"
            >
              {t.settings.close}
            </PixelTactileButton>
          </div>
        </TeakWoodFrame>
      </div>
    </div>
  );
};
