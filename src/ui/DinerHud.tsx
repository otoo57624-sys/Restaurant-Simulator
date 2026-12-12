import React, { useEffect, useRef, useState } from 'react';
import { InputActionType } from '../core/InputManager';
import { ARCHETYPE_BY_ID } from '../data/customerArchetypes';
import { I18N } from '../data/i18n';
import { useGameStore } from '../state/useGameStore';
import { CookingMiniGameOverlay } from './CookingMiniGameOverlay';
import { OrderTicketRail } from './OrderTicketRail';
import {
  AromaPixelIcon,
  BellPixelIcon,
  FlamePixelIcon,
  PixelDishArt,
  TrayPixelIcon,
} from './PixelDishArt';
import { EnamelHudCard, PixelTactileButton, TeakWoodFrame } from './PixelFrame';
import {
  ActionPixelIcon,
  ClockPixelIcon,
  ClosePixelIcon,
  CoinPixelIcon,
  GearPixelIcon,
  MoonPixelIcon,
  SpeedPixelIcon,
  StarPixelIcon,
  SunPixelIcon,
} from './PixelIcons';
import { UiSoundCue } from './TitleScreen';

interface HudDeltaPopup {
  readonly id: number;
  readonly kind: 'cash' | 'rep';
  readonly delta: number;
}

interface DinerHudProps {
  readonly onOpenSettings: () => void;
  readonly onOpenTickets: () => void;
  readonly onVirtualJoystick: (x: number, y: number) => void;
  readonly onVirtualAction: (action: InputActionType) => void;
  readonly onToggleSpeed: () => void;
  readonly onWokAction: () => void;
  readonly onDrinkAction: () => void;
  readonly onBoilerLift: () => void;
  readonly onSoundCue?: (cue: UiSoundCue) => void;
}

export const DinerHud: React.FC<DinerHudProps> = ({
  onOpenSettings,
  onOpenTickets,
  onVirtualJoystick,
  onVirtualAction,
  onToggleSpeed,
  onWokAction,
  onDrinkAction,
  onBoilerLift,
  onSoundCue,
}) => {
  const language = useGameStore((s) => s.settings.language);
  const isTouchDevice = useGameStore((s) => s.isTouchDevice);
  const hud = useGameStore((s) => s.hud);
  const cooking = useGameStore((s) => s.cooking);
  const activeTableHint = useGameStore((s) => s.activeTableHint);
  const serviceBanner = useGameStore((s) => s.serviceBanner);
  const setServiceBanner = useGameStore((s) => s.setServiceBanner);
  const setInspectedStationId = useGameStore((s) => s.setInspectedStationId);

  const prevCashRef = useRef<number>(hud.cash);
  const prevRepRef = useRef<number>(hud.reputation);
  const popupSeqRef = useRef<number>(0);
  const [deltaPopups, setDeltaPopups] = useState<readonly HudDeltaPopup[]>([]);
  const [coinGlint, setCoinGlint] = useState(false);
  const [repGlint, setRepGlint] = useState(false);

  useEffect(() => {
    const cashDiff = hud.cash - prevCashRef.current;
    const repDiff = hud.reputation - prevRepRef.current;
    prevCashRef.current = hud.cash;
    prevRepRef.current = hud.reputation;

    const added: HudDeltaPopup[] = [];
    if (cashDiff !== 0) {
      popupSeqRef.current += 1;
      added.push({ id: popupSeqRef.current, kind: 'cash', delta: cashDiff });
      setCoinGlint(true);
    }
    if (repDiff !== 0) {
      popupSeqRef.current += 1;
      added.push({ id: popupSeqRef.current, kind: 'rep', delta: repDiff });
      setRepGlint(true);
    }
    if (added.length === 0) {
      return;
    }
    setDeltaPopups((prev) => [...prev.slice(-4), ...added]);

    const clearGlint = window.setTimeout(() => {
      setCoinGlint(false);
      setRepGlint(false);
    }, 440);
    const clearPopup = window.setTimeout(() => {
      const ids = new Set(added.map((a) => a.id));
      setDeltaPopups((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1350);
    return () => {
      window.clearTimeout(clearGlint);
      window.clearTimeout(clearPopup);
    };
  }, [hud.cash, hud.reputation]);

  const t = I18N[language];
  const activeStation = hud.activeStationId ? t.stations[hud.activeStationId] : null;
  const inspectedStation = hud.inspectedStationId
    ? t.stations[hud.inspectedStationId]
    : null;

  const activeTableNum =
    hud.activeStationId === 'table_1'
      ? 1
      : hud.activeStationId === 'table_2'
        ? 2
        : hud.activeStationId === 'table_3'
          ? 3
          : null;

  const contextActionLabel = (() => {
    if (!activeStation) {
      return '';
    }
    if (activeTableNum !== null) {
      if (activeTableHint === 'serve_dish') {
        return t.service.serveTablePrompt(activeTableNum);
      }
      if (activeTableHint === 'take_order') {
        return t.service.takeOrderPrompt(activeTableNum);
      }
    }
    return t.hud.inspectPrompt(activeStation.name);
  })();

  const stickBaseRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const updateStickFromPointer = (clientX: number, clientY: number) => {
    const base = stickBaseRef.current;
    if (!base) {
      return;
    }
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);

    const ox = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const oy = dist > 0 ? Math.sin(angle) * clampedDist : 0;
    setKnobOffset({ x: ox, y: oy });

    onVirtualJoystick(ox / maxRadius, oy / maxRadius);
  };

  const resetStick = () => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    onVirtualJoystick(0, 0);
  };

  const aromaPct = Math.round(cooking.streetAromaAppeal);
  const boilerInPeak =
    cooking.activeBoiler !== null &&
    cooking.activeBoiler.progress >= cooking.activeBoiler.peakStart &&
    cooking.activeBoiler.progress <= cooking.activeBoiler.peakEnd;
  const actionHighlighted = Boolean(activeStation || cooking.activeWok || cooking.activeDrink);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* TOP BAR: Teakwood & Brass HUD Plaques */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left Cluster */}
        <div className="flex flex-col items-start gap-1.5">
          <TeakWoodFrame
            variant="brass"
            animateEntrance={false}
            className="pointer-events-auto flex flex-col gap-1 px-3.5 py-2.5"
          >
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#fff3c4] pixel-text-shadow-sm">
              <span className="font-pixel-num flex items-center gap-1.5 whitespace-nowrap tracking-wide">
                {hud.phase === 'PRE_OPENING' ? (
                  <SunPixelIcon className="w-4 h-4 shrink-0" />
                ) : (
                  <MoonPixelIcon className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                )}
                <span>{t.hud.nightLabel(hud.nightNumber)}</span>
              </span>
              <span className="text-[#8f5d38]" aria-hidden="true">
                |
              </span>
              <span className="font-pixel-num flex items-center gap-1.5 whitespace-nowrap text-[#9ef4ff]">
                <ClockPixelIcon className="w-3.5 h-3.5 text-[#35e8ff] shrink-0" />
                <span>{t.hud.timeLabel(hud.formattedTime)}</span>
              </span>
            </div>

            <div className="font-body-th flex items-center gap-2 text-[11px] sm:text-xs font-semibold pixel-text-shadow-sm">
              <span className="text-[#ffd28a] whitespace-nowrap">
                {t.hud.phases[hud.phase]}
              </span>
              <span className="text-[#8f5d38]" aria-hidden="true">
                /
              </span>
              <span
                className={`whitespace-nowrap font-bold ${
                  hud.isOpen ? 'text-[#35e8ff]' : 'text-[#ff8cc0]'
                }`}
              >
                {hud.isOpen ? t.hud.shopOpen : t.hud.shopClosed}
              </span>
            </div>

            {/* Street Aroma Appeal Meter with Animated Steam Wisps */}
            <div className="relative mt-0.5 flex items-center gap-2">
              <div className="relative shrink-0">
                <AromaPixelIcon className="w-4 h-4" />
                {aromaPct >= 55 && (
                  <div className="pointer-events-none absolute -top-2 left-0.5 flex gap-0.5" aria-hidden="true">
                    <span className="w-0.5 h-1.5 bg-[#fef08a]/85 animate-steam-wisp" />
                    <span
                      className="w-0.5 h-2 bg-[#bae6fd]/75 animate-steam-wisp"
                      style={{ animationDelay: '0.55s' }}
                    />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-[122px]">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#fde68a]">
                  <span className="font-body-th">{t.hud.aromaLabel(aromaPct)}</span>
                </div>
                <div className="relative mt-0.5 h-2 w-full bg-[#120b08] border border-[#6b4c35]">
                  <div
                    style={{ width: `${aromaPct}%` }}
                    className={`h-full transition-all duration-200 ${
                      aromaPct >= 70
                        ? 'bg-gradient-to-r from-[#f59e0b] to-[#fde047] shadow-[0_0_8px_rgba(253,224,71,0.5)]'
                        : aromaPct >= 45
                          ? 'bg-[#fb923c]'
                          : 'bg-[#64748b]'
                    }`}
                  />
                </div>
              </div>
            </div>
          </TeakWoodFrame>

          {/* Carried Item Preview Card & Background Boiler Simmer Badge */}
          <div className="flex flex-wrap items-center gap-1.5">
            {cooking.carried && (
              <EnamelHudCard
                tone="amber"
                className="pointer-events-auto flex items-center gap-2.5 px-3 py-1.5"
              >
                <div className="w-9 h-9 border border-[#b45309] bg-[#160e09] flex items-center justify-center shrink-0">
                  {cooking.carried.kind === 'prep_tray' ? (
                    <TrayPixelIcon className="w-6 h-6 shrink-0" />
                  ) : (
                    <PixelDishArt
                      recipeId={cooking.carried.recipeId}
                      friedEgg={cooking.carried.friedEgg}
                      className="w-8 h-8 shrink-0"
                    />
                  )}
                </div>
                <div className="leading-tight">
                  <div className="font-body-th text-[10px] font-bold text-[#fde68a]">
                    {cooking.carried.kind === 'prep_tray'
                      ? t.hud.carryingTrayLabel
                      : t.hud.carryingDishLabel}
                  </div>
                  <div className="font-body-th text-xs font-bold text-[#fff3c4] pixel-text-shadow-sm">
                    {t.recipes[cooking.carried.recipeId].name}
                    {cooking.carried.kind === 'cooked_dish' && (
                      <span className="font-pixel-num ml-1.5 text-[11px] text-[#9ef4ff]">
                        {t.hud.tempBadge(cooking.carried.temperature)}
                      </span>
                    )}
                  </div>
                </div>
              </EnamelHudCard>
            )}

            {cooking.activeBoiler && (
              <EnamelHudCard
                tone={
                  cooking.activeBoiler.overboiled
                    ? 'crimson'
                    : boilerInPeak
                      ? 'amber'
                      : 'teal'
                }
                className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold"
              >
                <FlamePixelIcon className="w-4 h-4 shrink-0" />
                <span
                  className={`font-body-th ${
                    cooking.activeBoiler.overboiled
                      ? 'text-[#fecaca]'
                      : boilerInPeak
                        ? 'text-[#fef08a]'
                        : 'text-[#bae6fd]'
                  }`}
                >
                  {cooking.activeBoiler.overboiled
                    ? t.cooking.boilerOverboiled
                    : boilerInPeak
                      ? t.cooking.boilerPeakReady
                      : t.cooking.boilerSimmering}
                </span>
              </EnamelHudCard>
            )}
          </div>

          {/* Live Customer Order Slip Rail */}
          <OrderTicketRail onSoundCue={onSoundCue} />
        </div>

        {/* Top-Right Cluster */}
        <div className="pointer-events-auto relative flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <EnamelHudCard
              tone="teak"
              className="hidden md:flex items-center gap-3 px-3.5 py-2 text-xs sm:text-sm font-bold"
            >
              <span
                className={`font-pixel-num flex items-center gap-1.5 text-[#fde68a] whitespace-nowrap ${
                  coinGlint ? 'animate-coin-glint' : ''
                }`}
              >
                <CoinPixelIcon className="w-4 h-4 shrink-0" />
                <span>{t.hud.cashLabel(hud.cash)}</span>
              </span>
              <span className="text-[#8f5d38]" aria-hidden="true">
                |
              </span>
              <span
                className={`font-pixel-num flex items-center gap-1.5 text-[#bae6fd] whitespace-nowrap ${
                  repGlint ? 'animate-coin-glint' : ''
                }`}
              >
                <StarPixelIcon className="w-4 h-4 shrink-0" />
                <span>{t.hud.reputationLabel(hud.reputation)}</span>
              </span>
            </EnamelHudCard>

            <PixelTactileButton
              variant="wood"
              onClick={onOpenTickets}
              className="min-h-[42px] px-2.5 sm:px-3.5 py-2 flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0"
            >
              <BellPixelIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{t.hud.ticketBoardButton}</span>
              <span className="font-pixel-num px-1.5 py-0.5 bg-[#24140d] border border-[#8f5d38] text-[#fde68a] text-xs leading-none">
                {cooking.passSlots.length}
              </span>
            </PixelTactileButton>

            <PixelTactileButton
              variant={hud.timeSpeed === 8 ? 'amber' : 'steel'}
              onClick={onToggleSpeed}
              title={t.hud.speedLabel(hud.timeSpeed)}
              className="min-h-[42px] px-2.5 sm:px-3.5 py-2 flex items-center gap-1.5 text-xs whitespace-nowrap shrink-0"
            >
              <SpeedPixelIcon className="w-3.5 h-3.5" />
              <span className="font-pixel-num hidden sm:inline">
                {t.hud.speedLabel(hud.timeSpeed)}
              </span>
            </PixelTactileButton>

            <PixelTactileButton
              variant="steel"
              onClick={onOpenSettings}
              aria-label={t.settingsButton}
              className="group min-w-[42px] min-h-[42px] px-2.5 py-2 flex items-center justify-center shrink-0"
            >
              <GearPixelIcon className="w-4 h-4 text-[#fbbf24] transition-transform duration-300 group-hover:rotate-90" />
            </PixelTactileButton>
          </div>

          {/* Compact Cash & Reputation Card for < md screens */}
          <EnamelHudCard
            tone="teak"
            className="flex md:hidden items-center gap-2 px-2.5 py-1 text-[11px] font-bold"
          >
            <span
              className={`font-pixel-num flex items-center gap-1 text-[#fde68a] whitespace-nowrap ${
                coinGlint ? 'animate-coin-glint' : ''
              }`}
            >
              <CoinPixelIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.hud.cashLabel(hud.cash)}</span>
            </span>
            <span className="text-[#8f5d38]" aria-hidden="true">
              |
            </span>
            <span
              className={`font-pixel-num flex items-center gap-1 text-[#bae6fd] whitespace-nowrap ${
                repGlint ? 'animate-coin-glint' : ''
              }`}
            >
              <StarPixelIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.hud.reputationLabel(hud.reputation)}</span>
            </span>
          </EnamelHudCard>

          {/* Floating Animated Cash & Reputation Delta Popups */}
          {deltaPopups.length > 0 && (
            <div
              className="pointer-events-none flex flex-col items-end gap-1 pt-0.5 pr-1"
              aria-hidden="true"
            >
              {deltaPopups.map((p) => (
                <div
                  key={p.id}
                  className={`animate-reward-pop font-pixel-num flex items-center gap-1 px-2 py-0.5 border border-[#090814] text-xs font-extrabold shadow-[0_2px_0_#090814] ${
                    p.kind === 'cash'
                      ? 'bg-[#2a1a12]/95 text-[#fde047]'
                      : p.delta > 0
                        ? 'bg-[#0e222e]/95 text-[#9ef4ff]'
                        : 'bg-[#36131a]/95 text-[#fca5a5]'
                  }`}
                >
                  {p.kind === 'cash' ? (
                    <CoinPixelIcon className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <StarPixelIcon className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{p.delta > 0 ? `+${p.delta}` : `${p.delta}`}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CENTER-BOTTOM: Mini-Game Overlay + Service Reaction Toast + Station Inspection + Context Prompt */}
      <div className="flex flex-col items-center gap-2.5">
        <CookingMiniGameOverlay
          activeStationId={hud.activeStationId}
          onWokAction={onWokAction}
          onDrinkAction={onDrinkAction}
          onBoilerLift={onBoilerLift}
        />

        {serviceBanner && !cooking.activeWok && !cooking.activeDrink && (
          <EnamelHudCard
            tone={
              serviceBanner.kind === 'walkout'
                ? 'crimson'
                : serviceBanner.kind === 'served'
                  ? 'amber'
                  : 'teal'
            }
            className="pointer-events-auto animate-pixel-modal-in w-full max-w-md px-3.5 py-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                {serviceBanner.kind === 'served' && (
                  <div className="font-body-th flex flex-wrap items-center gap-2 text-xs font-extrabold tabular-nums">
                    {serviceBanner.archetypeId && (
                      <span className="text-[#fff3c4]">
                        {ARCHETYPE_BY_ID[serviceBanner.archetypeId].copy[language].name}
                      </span>
                    )}
                    <span className="font-pixel-num text-[#fde047]">
                      {t.service.earnedCashText(
                        serviceBanner.basePriceThb ?? 0,
                        serviceBanner.tipThb ?? 0,
                      )}
                    </span>
                    {(serviceBanner.reputationDelta ?? 0) !== 0 && (
                      <span
                        className={`font-pixel-num ${
                          (serviceBanner.reputationDelta ?? 0) > 0
                            ? 'text-[#86efac]'
                            : 'text-[#fca5a5]'
                        }`}
                      >
                        {t.service.repDeltaText(serviceBanner.reputationDelta ?? 0)}
                      </span>
                    )}
                    {serviceBanner.isPhotoOpS && (
                      <span className="text-[#67e8f9]">
                        · {t.service.photoSnappedBadge}
                      </span>
                    )}
                  </div>
                )}

                {serviceBanner.kind === 'order_taken' && (
                  <div className="font-body-th text-xs font-extrabold text-[#bae6fd]">
                    {t.service.orderTakenToast(
                      serviceBanner.tableNumber ?? 1,
                      serviceBanner.dishName ?? '',
                    )}
                  </div>
                )}

                {serviceBanner.kind === 'walkout' && (
                  <div className="font-body-th text-xs font-extrabold text-[#fecaca]">
                    {t.service.customerWalkedOutToast}
                  </div>
                )}

                {serviceBanner.quoteText && (
                  <p className="font-body-th mt-0.5 text-[11px] sm:text-xs font-medium text-[#f5efe6] leading-snug">
                    {serviceBanner.quoteText}
                  </p>
                )}
              </div>
              <PixelTactileButton
                variant="steel"
                onClick={() => setServiceBanner(null)}
                aria-label={t.settings.close}
                className="min-w-[30px] min-h-[30px] flex items-center justify-center shrink-0"
              >
                <ClosePixelIcon className="w-3 h-3" />
              </PixelTactileButton>
            </div>
          </EnamelHudCard>
        )}

        {inspectedStation && (
          <EnamelHudCard
            tone="teal"
            className="pointer-events-auto animate-pixel-modal-in w-full max-w-md px-4 py-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-th-display text-base sm:text-lg text-[#fff3c4]">
                  {inspectedStation.name}
                </h2>
                <p className="font-body-th mt-1 text-xs sm:text-sm text-[#e0f2fe]">
                  {inspectedStation.description}
                </p>
                <p className="font-body-th mt-1.5 text-[11px] sm:text-xs font-semibold text-[#7dd3fc]">
                  {inspectedStation.actionHint}
                </p>
              </div>
              <PixelTactileButton
                variant="steel"
                onClick={() => setInspectedStationId(null)}
                aria-label={t.settings.close}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
              >
                <ClosePixelIcon className="w-3.5 h-3.5" />
              </PixelTactileButton>
            </div>
          </EnamelHudCard>
        )}

        {/* Bottom Interactive Row */}
        <div className="w-full flex items-end justify-between gap-2">
          {/* Left Touch Translucent-Brass Virtual Joystick */}
          <div className={isTouchDevice ? 'pointer-events-auto' : 'hidden'}>
            <div
              ref={stickBaseRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                activePointerId.current = e.pointerId;
                updateStickFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (activePointerId.current === e.pointerId) {
                  updateStickFromPointer(e.clientX, e.clientY);
                }
              }}
              onPointerUp={(e) => {
                if (activePointerId.current === e.pointerId) {
                  resetStick();
                }
              }}
              onPointerCancel={resetStick}
              className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#241610]/85 border-2 border-[#d97706] shadow-[inset_0_2px_0_rgba(255,224,166,0.24),0_4px_0_rgba(9,8,20,0.86)] flex items-center justify-center touch-none select-none"
            >
              {/* Subtle Brass Crosshair Tick Marks */}
              <div className="pointer-events-none absolute top-2 bottom-2 w-[1px] bg-[#fbbf24]/25" />
              <div className="pointer-events-none absolute left-2 right-2 h-[1px] bg-[#fbbf24]/25" />
              <div
                style={{
                  transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
                }}
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-b from-[#fde68a] to-[#d97706] border-2 border-[#fffbeb] shadow-[0_2px_0_#78350f]"
              />
            </div>
          </div>

          {/* Center Interactive Station Context Prompt */}
          <div className="flex-1 flex justify-center">
            {activeStation && !cooking.activeWok && !cooking.activeDrink && (
              <PixelTactileButton
                variant={
                  activeTableNum !== null && activeTableHint === 'take_order'
                    ? 'cyan'
                    : 'amber'
                }
                onClick={() => onVirtualAction('interact')}
                className="pointer-events-auto animate-pixel-modal-in flex items-center gap-2 min-h-[44px] px-4 py-2 text-xs sm:text-sm ring-2 ring-[#fef3c7]/65"
              >
                <ActionPixelIcon className="w-4 h-4 shrink-0" />
                <span>{contextActionLabel}</span>
              </PixelTactileButton>
            )}
          </div>

          {/* Right Touch Context Action Buttons */}
          <div className={isTouchDevice ? 'pointer-events-auto flex items-center gap-2' : 'hidden'}>
            <PixelTactileButton
              variant="cyan"
              onClick={() => onVirtualAction('quickAction')}
              className="min-w-[58px] min-h-[54px] px-3 text-xs flex flex-col items-center justify-center gap-1 select-none"
            >
              <SpeedPixelIcon className="w-4 h-4" />
              <span>{t.hud.quickTimeButton}</span>
            </PixelTactileButton>

            <PixelTactileButton
              variant={actionHighlighted ? 'amber' : 'steel'}
              onClick={() => onVirtualAction('interact')}
              disabled={!actionHighlighted}
              className={`min-w-[66px] min-h-[64px] px-3 text-xs flex flex-col items-center justify-center gap-1 select-none ${
                actionHighlighted ? 'ring-2 ring-[#fef3c7]/65' : ''
              }`}
            >
              <ActionPixelIcon className="w-5 h-5" />
              <span>{t.hud.inspectTapButton}</span>
            </PixelTactileButton>
          </div>
        </div>
      </div>
    </div>
  );
};


