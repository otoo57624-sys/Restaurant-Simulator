import React from 'react';
import { I18N } from '../data/i18n';
import { StationId } from '../data/stations';
import { useGameStore } from '../state/useGameStore';
import { CookingMiniGameCanvas } from './CookingMiniGameCanvas';
import { FlamePixelIcon, PixelDishArt } from './PixelDishArt';
import { PixelTactileButton, TeakWoodFrame } from './PixelFrame';
import { ActionPixelIcon } from './PixelIcons';

interface CookingMiniGameOverlayProps {
  readonly activeStationId: StationId | null;
  readonly onWokAction: () => void;
  readonly onDrinkAction: () => void;
  readonly onBoilerLift: () => void;
}

export const CookingMiniGameOverlay: React.FC<CookingMiniGameOverlayProps> = ({
  activeStationId,
  onWokAction,
  onDrinkAction,
  onBoilerLift,
}) => {
  const language = useGameStore((s) => s.settings.language);
  const { activeWok, activeDrink, activeBoiler, carried } = useGameStore((s) => s.cooking);
  const t = I18N[language];

  // 1. Wok Hei Active Mini-Game Stage
  if (activeWok) {
    const recipeName = t.recipes[activeWok.recipeId].name;
    const promptText =
      activeWok.stage === 'HEAT_AND_TOSS'
        ? t.cooking.wokHeatPrompt
        : activeWok.stage === 'SEASONING_TAP'
          ? t.cooking.wokSeasonPrompt
          : t.cooking.wokPlatePrompt;

    const actionText =
      activeWok.stage === 'HEAT_AND_TOSS'
        ? t.cooking.wokActionHeat
        : activeWok.stage === 'SEASONING_TAP'
          ? t.cooking.wokActionSeason
          : t.cooking.wokActionPlate;

    return (
      <TeakWoodFrame variant="brass" className="pointer-events-auto w-full max-w-md p-3.5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#5c3926]">
          <div className="flex items-center gap-2 min-w-0">
            <FlamePixelIcon className="w-5 h-5 shrink-0" />
            <div className="min-w-0">
              <div className="font-body-th text-[11px] font-bold text-[#fbbf24] truncate">
                {t.cooking.wokTitle}
              </div>
              <div className="font-th-display text-sm sm:text-base text-[#fff3c4] truncate">{recipeName}</div>
            </div>
          </div>
          <PixelDishArt
            recipeId={activeWok.recipeId}
            friedEgg={activeWok.friedEgg}
            showSteam
            className="w-10 h-10 shrink-0"
          />
        </div>

        <div className="mt-2.5">
          <CookingMiniGameCanvas
            activeWok={activeWok}
            activeBoiler={null}
            activeDrink={null}
          />
        </div>

        <p className="font-body-th mt-2 text-xs text-[#f5ebd6] font-semibold">{promptText}</p>

        <PixelTactileButton
          variant="amber"
          onClick={onWokAction}
          className="mt-2.5 w-full min-h-[42px] px-4 py-2 text-sm flex items-center justify-center gap-2"
        >
          <ActionPixelIcon className="w-4 h-4" />
          <span>{actionText}</span>
        </PixelTactileButton>
      </TeakWoodFrame>
    );
  }

  // 2. Drink Counter Active 3-Step Mini-Game Stage
  if (activeDrink) {
    const recipeName = t.recipes[activeDrink.recipeId].name;
    const promptText =
      activeDrink.stage === 'SCOOP_ICE'
        ? t.cooking.drinkScoopPrompt
        : activeDrink.stage === 'POUR_BASE'
          ? t.cooking.drinkPourPrompt
          : t.cooking.drinkMilkPrompt;

    const actionText =
      activeDrink.stage === 'SCOOP_ICE'
        ? t.cooking.drinkActionScoop
        : activeDrink.stage === 'POUR_BASE'
          ? t.cooking.drinkActionPour
          : t.cooking.drinkActionMilk;

    return (
      <TeakWoodFrame variant="teak" className="pointer-events-auto w-full max-w-md p-3.5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#5c3926]">
          <div className="min-w-0">
            <div className="font-body-th text-[11px] font-bold text-[#9ef4ff] truncate">
              {t.cooking.drinkTitle}
            </div>
            <div className="font-th-display text-sm sm:text-base text-[#fff3c4] truncate">{recipeName}</div>
          </div>
          <PixelDishArt recipeId={activeDrink.recipeId} className="w-10 h-10 shrink-0" />
        </div>

        <div className="mt-2.5">
          <CookingMiniGameCanvas
            activeWok={null}
            activeBoiler={null}
            activeDrink={activeDrink}
          />
        </div>

        <p className="font-body-th mt-2 text-xs text-[#f5ebd6] font-semibold">{promptText}</p>

        <PixelTactileButton
          variant="cyan"
          onClick={onDrinkAction}
          className="mt-2.5 w-full min-h-[42px] px-4 py-2 text-sm flex items-center justify-center gap-2"
        >
          <ActionPixelIcon className="w-4 h-4" />
          <span>{actionText}</span>
        </PixelTactileButton>
      </TeakWoodFrame>
    );
  }

  // 3. Boiler Active Stage when standing near Soup Boiler
  if (activeBoiler && activeStationId === 'boiler') {
    const inPeak =
      activeBoiler.progress >= activeBoiler.peakStart &&
      activeBoiler.progress <= activeBoiler.peakEnd;
    const canLift = carried === null;

    return (
      <TeakWoodFrame variant="steel" className="pointer-events-auto w-full max-w-md p-3.5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#334155]">
          <div className="min-w-0">
            <div className="font-body-th text-[11px] font-bold text-[#38bdf8]">
              {t.cooking.boilerActiveTitle}
            </div>
            <div
              className={`font-body-th text-xs font-bold ${
                activeBoiler.overboiled
                  ? 'text-[#fca5a5]'
                  : inPeak
                    ? 'text-[#86efac]'
                    : 'text-[#e2e8f0]'
              }`}
            >
              {activeBoiler.overboiled
                ? t.cooking.boilerOverboiled
                : inPeak
                  ? t.cooking.boilerPeakReady
                  : t.cooking.boilerSimmering}
            </div>
          </div>
          <PixelDishArt
            recipeId={activeBoiler.recipeId}
            showSteam
            className="w-10 h-10 shrink-0"
          />
        </div>

        <div className="mt-2.5">
          <CookingMiniGameCanvas
            activeWok={null}
            activeBoiler={activeBoiler}
            activeDrink={null}
          />
        </div>

        <PixelTactileButton
          variant={inPeak ? 'emerald' : 'cyan'}
          disabled={!canLift}
          onClick={onBoilerLift}
          className="mt-2.5 w-full min-h-[40px] px-4 py-2 text-sm flex items-center justify-center gap-2"
        >
          <ActionPixelIcon className="w-4 h-4" />
          <span>{t.cooking.boilerLiftButton}</span>
        </PixelTactileButton>
      </TeakWoodFrame>
    );
  }

  return null;
};

