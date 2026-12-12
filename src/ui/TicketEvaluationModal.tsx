import React, { useEffect, useRef, useState } from 'react';
import { I18N } from '../data/i18n';
import { useGameStore } from '../state/useGameStore';
import {
  BellPixelIcon,
  ChiliPixelIcon,
  FlamePixelIcon,
  PixelDishArt,
  RankStampBadge,
} from './PixelDishArt';
import { OrderSlipCard, PixelTactileButton, TeakWoodFrame } from './PixelFrame';
import { ClosePixelIcon, StarPixelIcon } from './PixelIcons';
import { UiSoundCue } from './TitleScreen';

interface TicketEvaluationModalProps {
  readonly onPlaceOnPass: () => void;
  readonly onPickFromPass: (index: number) => void;
  readonly onServeDish: (source: 'carried' | number) => void;
  readonly onRefreshTickets: () => void;
  readonly onClose: () => void;
  readonly onSoundCue?: (cue: UiSoundCue) => void;
}

export const TicketEvaluationModal: React.FC<TicketEvaluationModalProps> = ({
  onPlaceOnPass,
  onPickFromPass,
  onServeDish,
  onRefreshTickets,
  onClose,
  onSoundCue,
}) => {
  const language = useGameStore((s) => s.settings.language);
  const { carried, passSlots, tickets } = useGameStore((s) => s.cooking);
  const liveOrders = useGameStore((s) => s.liveOrders);
  const isOpen = useGameStore((s) => s.hud.isOpen);
  const evaluationResult = useGameStore((s) => s.evaluationResult);
  const setEvaluationResult = useGameStore((s) => s.setEvaluationResult);
  const t = I18N[language];

  const [forcePractice, setForcePractice] = useState(false);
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

  const showLiveOrders = !forcePractice && (isOpen || liveOrders.length > 0);
  const carriedDish = carried?.kind === 'cooked_dish' ? carried : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.cooking.passTitle}
      className={`fixed inset-0 z-30 flex items-center justify-center bg-[#06050e]/80 p-3 sm:p-5 overflow-y-auto transition-opacity duration-150 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={handleClose}
    >
      <div className="w-full max-w-3xl my-auto" onClick={(e) => e.stopPropagation()}>
        <TeakWoodFrame variant="teak" closing={closing} className="p-4 sm:p-5 text-[#f5efe6]">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#78492a]">
            <div className="flex items-center gap-2.5">
              <BellPixelIcon className="w-5 h-5 shrink-0" />
              <div>
                <h2 className="font-th-display text-lg sm:text-xl text-[#fff3c4] pixel-text-shadow-sm">
                  {t.cooking.passTitle}
                </h2>
                <p className="font-body-th text-xs text-[#e2cba8]">{t.cooking.passSubtitle}</p>
              </div>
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

          {/* Dish Evaluation Card — Stamped Thai Diner Order Receipt */}
          {evaluationResult ? (
            <div className="mt-3.5">
              <OrderSlipCard active className="p-4 pl-6">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <PixelDishArt
                      recipeId={evaluationResult.recipeId}
                      showSteam
                      className="w-14 h-14 shrink-0"
                    />
                    <div>
                      <div className="font-body-th text-xs font-extrabold text-[#9a3412] tracking-wide">
                        {t.cooking.evalTitle}
                      </div>
                      <h3 className="font-th-display text-base sm:text-lg text-[#1f140e]">
                        {t.recipes[evaluationResult.recipeId].name}
                      </h3>
                    </div>
                  </div>

                  <RankStampBadge
                    rank={evaluationResult.breakdown.rank}
                    score={evaluationResult.breakdown.total}
                  />
                </div>

                {/* 4-Pillar Ink Progress Bars */}
                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      ['taste', evaluationResult.breakdown.taste, '#ea580c'],
                      ['freshness', evaluationResult.breakdown.freshness, '#16a34a'],
                      ['temperature', evaluationResult.breakdown.temperature, '#0284c7'],
                      ['presentation', evaluationResult.breakdown.presentation, '#9333ea'],
                    ] as const
                  ).map(([key, score, barColor]) => (
                    <div
                      key={key}
                      className="bg-[#fff9eb]/85 border border-[#b89f78] p-2"
                    >
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="font-body-th text-[#3a281d]">{t.cooking.pillars[key]}</span>
                        <span className="font-pixel-num text-[#1f140e]">{score}/100</span>
                      </div>
                      <div className="mt-1 h-2.5 w-full bg-[#d6c5a7] border border-[#785c3f]">
                        <div
                          style={{ width: `${score}%`, backgroundColor: barColor }}
                          className="h-full transition-all duration-300"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Feedback & Mastery Rewards */}
                <p className="font-body-th mt-3 text-xs sm:text-sm font-bold text-[#221812]">
                  {t.cooking.feedback[evaluationResult.feedbackKey]}
                </p>

                <div className="font-body-th mt-2.5 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                  <span className="font-pixel-num inline-flex items-center gap-1 px-2.5 py-1 bg-[#dcfce7] border border-[#15803d] text-[#14532d]">
                    <StarPixelIcon className="w-3.5 h-3.5" />
                    <span>{t.cooking.evalMasteryGained(evaluationResult.gainedXp)}</span>
                  </span>

                  {evaluationResult.matchedTicket && (
                    <span className="px-2.5 py-1 bg-[#e0f2fe] border border-[#0369a1] text-[#0c4a6e]">
                      {t.cooking.evalTicketMatched}
                    </span>
                  )}

                  {evaluationResult.unlockedSecretNow && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#fae8ff] border border-[#9333ea] text-[#581c87]">
                      <FlamePixelIcon className="w-3.5 h-3.5" />
                      <span>{t.cooking.evalSecretUnlocked}</span>
                    </span>
                  )}
                </div>

                <PixelTactileButton
                  variant="amber"
                  onClick={() => {
                    onSoundCue?.('brass');
                    setEvaluationResult(null);
                  }}
                  className="mt-4 w-full min-h-[42px] px-4 py-2 text-sm"
                >
                  {t.cooking.evalClose}
                </PixelTactileButton>
              </OrderSlipCard>
            </div>
          ) : (
            <div className="mt-3.5 grid grid-cols-1 md:grid-cols-12 gap-3.5">
              {/* Left: Live Night-Shift Orders OR Practice Ticket Board */}
              <div className="md:col-span-6 bg-[#1a0f0a]/80 border-2 border-[#6b442d] p-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#4a2c1d]">
                  <h3 className="font-body-th text-xs sm:text-sm font-bold text-[#fde68a]">
                    {showLiveOrders
                      ? t.service.liveOrdersTitle
                      : t.cooking.practiceBoardTitle}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    {(isOpen || liveOrders.length > 0) && (
                      <PixelTactileButton
                        variant={forcePractice ? 'amber' : 'wood'}
                        onClick={() => {
                          onSoundCue?.('paper');
                          setForcePractice((v) => !v);
                        }}
                        className="px-2 py-1 text-[11px]"
                      >
                        {forcePractice
                          ? t.service.liveTableTag
                          : t.cooking.practiceBoardTitle}
                      </PixelTactileButton>
                    )}
                    {!showLiveOrders && (
                      <PixelTactileButton
                        variant="cyan"
                        onClick={onRefreshTickets}
                        className="px-2.5 py-1 text-[11px]"
                      >
                        {t.cooking.refreshTickets}
                      </PixelTactileButton>
                    )}
                  </div>
                </div>

                {showLiveOrders ? (
                  <div className="mt-2.5 space-y-2.5">
                    {liveOrders.length === 0 ? (
                      <div className="font-body-th p-3 bg-[#120b08] border border-dashed border-[#6b442d] text-xs text-[#cbb8a0]">
                        {t.service.liveOrdersEmpty}
                      </div>
                    ) : (
                      liveOrders.map((order) => {
                        const isUrgent =
                          order.patienceRemaining / Math.max(1, order.patienceMax) < 0.3;
                        return (
                          <OrderSlipCard key={order.id} urgent={isUrgent}>
                            <div className="flex items-center gap-2.5 p-2 pl-4">
                              <PixelDishArt
                                recipeId={order.recipeId}
                                friedEgg={order.friedEgg}
                                className="w-10 h-10 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#9a3412]">
                                  <span className="font-body-th">{t.service.tableBadge(order.tableNumber)}</span>
                                  <span className="font-pixel-num">#{order.orderNumber}</span>
                                </div>
                              <div className="font-body-th text-xs font-extrabold text-[#1f140e] truncate">
                                {t.recipes[order.recipeId].name}
                              </div>
                              <div className="font-body-th mt-0.5 flex items-center gap-2 text-[11px] font-bold text-[#5c4330]">
                                <span className="inline-flex items-center gap-1">
                                  <ChiliPixelIcon level={order.spiceLevel} className="w-3 h-3" />
                                  <span>{t.cooking.spiceLabels[order.spiceLevel]}</span>
                                </span>
                                {order.friedEgg && (
                                  <span className="text-[#9a3412]">
                                    · {t.cooking.friedEggLabel}
                                  </span>
                                )}
                              </div>
                              </div>
                            </div>
                          </OrderSlipCard>
                        );
                      })
                    )}
                  </div>
                ) : (
                  <div className="mt-2.5 space-y-2.5">
                    {tickets.map((tk) => (
                      <OrderSlipCard key={tk.id}>
                        <div className="flex items-center gap-2.5 p-2 pl-4">
                          <PixelDishArt
                            recipeId={tk.recipeId}
                            friedEgg={tk.friedEgg}
                            className="w-10 h-10 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-body-th text-xs font-extrabold text-[#1f140e] truncate">
                              <span className="font-pixel-num">#{tk.labelIndex}</span> · {t.recipes[tk.recipeId].name}
                            </div>
                            <div className="font-body-th mt-0.5 flex items-center gap-2 text-[11px] font-bold text-[#5c4330]">
                              <span className="inline-flex items-center gap-1">
                                <ChiliPixelIcon level={tk.spiceLevel} className="w-3 h-3" />
                                <span>{t.cooking.spiceLabels[tk.spiceLevel]}</span>
                              </span>
                              {tk.friedEgg && (
                                <span className="text-[#9a3412]">
                                  · {t.cooking.friedEggLabel}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </OrderSlipCard>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Held Dish & 3 Heated Pass Slots */}
              <div className="md:col-span-6 flex flex-col gap-3 bg-[#1a0f0a]/80 border-2 border-[#6b442d] p-3">
                {/* Held Dish Card */}
                <div className="p-2.5 bg-[#2a1912] border-2 border-[#925b36]">
                  {carriedDish ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2.5">
                        <PixelDishArt
                          recipeId={carriedDish.recipeId}
                          friedEgg={carriedDish.friedEgg}
                          showSteam
                          className="w-11 h-11 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-body-th text-xs font-bold text-[#fff3c4] truncate">
                            {t.recipes[carriedDish.recipeId].name}
                          </div>
                          <div className="font-pixel-num text-[11px] font-bold text-[#9ef4ff]">
                            {t.hud.tempBadge(carriedDish.temperature)}
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <PixelTactileButton
                          variant="wood"
                          disabled={passSlots.length >= 3}
                          onClick={onPlaceOnPass}
                          className="min-h-[36px] px-2 py-1 text-xs"
                        >
                          {t.cooking.placeOnPass}
                        </PixelTactileButton>
                        <PixelTactileButton
                          variant="amber"
                          onClick={() => onServeDish('carried')}
                          className="min-h-[36px] px-2 py-1 text-xs"
                        >
                          {t.cooking.serveAndEvaluate}
                        </PixelTactileButton>
                      </div>
                    </div>
                  ) : (
                    <p className="font-body-th text-xs text-[#e2cba8]">
                      {carried?.kind === 'prep_tray'
                        ? t.cooking.handTrayReadyHint
                        : t.cooking.noDishReadyHint}
                    </p>
                  )}
                </div>

                {/* Heated Pass Slots (up to 3) */}
                <div>
                  <h3 className="font-body-th text-xs font-bold text-[#ffd28a] mb-1.5">
                    {t.cooking.passSlotsTitle}
                  </h3>
                  <div className="space-y-2">
                    {[0, 1, 2].map((idx) => {
                      const slot = passSlots[idx];
                      if (!slot) {
                        return (
                          <div
                            key={idx}
                            className="font-body-th h-12 px-3 flex items-center bg-[#120b08] border border-dashed border-[#6b442d] text-xs text-[#9c7c63]"
                          >
                            {t.cooking.emptyPassSlot}
                          </div>
                        );
                      }
                      return (
                        <div
                          key={slot.uid}
                          className="flex items-center justify-between gap-2 p-2 bg-[#2a1912] border-2 border-[#7c4d32]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <PixelDishArt
                              recipeId={slot.recipeId}
                              friedEgg={slot.friedEgg}
                              className="w-9 h-9 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-body-th text-xs font-bold text-[#fff3c4] truncate">
                                {t.recipes[slot.recipeId].name}
                              </div>
                              <div className="font-pixel-num text-[11px] font-bold text-[#9ef4ff]">
                                {t.hud.tempBadge(slot.temperature)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {carried === null && (
                              <PixelTactileButton
                                variant="wood"
                                onClick={() => onPickFromPass(idx)}
                                className="px-2 py-1 text-[11px]"
                              >
                                {t.cooking.pickUpDish}
                              </PixelTactileButton>
                            )}
                            <PixelTactileButton
                              variant="amber"
                              onClick={() => onServeDish(idx)}
                              className="px-2 py-1 text-[11px]"
                            >
                              {t.cooking.serveAndEvaluate}
                            </PixelTactileButton>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </TeakWoodFrame>
      </div>
    </div>
  );
};
