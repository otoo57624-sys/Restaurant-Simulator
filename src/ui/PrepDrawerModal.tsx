import React, { useEffect, useMemo, useRef, useState } from 'react';
import { I18N } from '../data/i18n';
import { CookingStationType, RECIPE_BY_ID, RECIPES, RecipeId, SpiceLevel } from '../data/recipes';
import { useGameStore } from '../state/useGameStore';
import { MASTERY_XP_THRESHOLDS } from '../systems/CookingSystem';
import { ClosePixelIcon, StarPixelIcon } from './PixelIcons';
import {
  ChiliPixelIcon,
  FlamePixelIcon,
  PixelDishArt,
  PixelIngredientArt,
  TrayPixelIcon,
} from './PixelDishArt';
import { OrderSlipCard, PixelTactileButton, TeakWoodFrame } from './PixelFrame';
import { UiSoundCue } from './TitleScreen';

interface PrepDrawerModalProps {
  readonly onGrabTray: (
    recipeId: RecipeId,
    spiceLevel: SpiceLevel,
    friedEgg: boolean,
    useSecretVariant: boolean,
  ) => void;
  readonly onClose: () => void;
  readonly onSoundCue?: (cue: UiSoundCue) => void;
}

const STATION_INK_COLORS: Record<CookingStationType, string> = {
  wok: 'text-[#9a3412]',
  boiler: 'text-[#075985]',
  drink: 'text-[#6b21a8]',
};

export const PrepDrawerModal: React.FC<PrepDrawerModalProps> = ({
  onGrabTray,
  onClose,
  onSoundCue,
}) => {
  const language = useGameStore((s) => s.settings.language);
  const masteryMap = useGameStore((s) => s.masteryMap);
  const freshnessMap = useGameStore((s) => s.freshnessMap);
  const filterStation = useGameStore((s) => s.prepFilterStation);
  const setPrepFilterStation = useGameStore((s) => s.setPrepFilterStation);
  const carried = useGameStore((s) => s.cooking.carried);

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

  const t = I18N[language];

  const visibleRecipes = useMemo(() => {
    if (!filterStation) {
      return RECIPES;
    }
    return RECIPES.filter((r) => r.station === filterStation);
  }, [filterStation]);

  const [selectedId, setSelectedId] = useState<RecipeId>(
    visibleRecipes[0]?.id ?? 'pad_kra_pao',
  );
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('medium');
  const [friedEgg, setFriedEgg] = useState<boolean>(false);
  const [useSecretVariant, setUseSecretVariant] = useState<boolean>(false);

  const activeRecipe = useMemo(() => {
    const found = visibleRecipes.find((r) => r.id === selectedId);
    return found ?? visibleRecipes[0] ?? RECIPE_BY_ID.pad_kra_pao;
  }, [selectedId, visibleRecipes]);

  const recipeText = t.recipes[activeRecipe.id];
  const mastery = masteryMap[activeRecipe.id];
  const secretUnlocked = mastery.level >= 3;

  const avgFreshness = useMemo(() => {
    let sum = 0;
    for (const ing of activeRecipe.ingredients) {
      sum += freshnessMap[ing] ?? 95;
    }
    return Math.round(sum / Math.max(1, activeRecipe.ingredients.length));
  }, [activeRecipe, freshnessMap]);

  const xpFloor = MASTERY_XP_THRESHOLDS[Math.min(4, mastery.level - 1)] ?? 0;
  const xpProgressPct =
    mastery.level >= 5
      ? 100
      : Math.min(
          100,
          Math.max(
            0,
            Math.round(((mastery.xp - xpFloor) / Math.max(1, mastery.xpToNext - xpFloor)) * 100),
          ),
        );

  const canGrab = carried === null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.cooking.prepTitle}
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
              <TrayPixelIcon className="w-5 h-5 text-[#fbbf24] shrink-0" />
              <div>
                <h2 className="font-th-display text-lg sm:text-xl text-[#fff3c4] pixel-text-shadow-sm">
                  {t.cooking.prepTitle}
                </h2>
                <p className="font-body-th text-xs text-[#e2cba8]">{t.cooking.prepSubtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {filterStation && (
                <PixelTactileButton
                  variant="cyan"
                  onClick={() => {
                    onSoundCue?.('brass');
                    setPrepFilterStation(null);
                  }}
                  className="min-h-[38px] px-3 py-1 text-xs"
                >
                  {t.cooking.showAllRecipes}
                </PixelTactileButton>
              )}
              <PixelTactileButton
                variant="wood"
                onClick={handleClose}
                aria-label={t.settings.close}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center"
              >
                <ClosePixelIcon className="w-4 h-4" />
              </PixelTactileButton>
            </div>
          </div>

          {/* Two-column layout */}
          <div className="mt-3.5 grid grid-cols-1 md:grid-cols-12 gap-3.5">
            {/* Left: 6 Starter Recipes as Parchment Cards */}
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 content-start">
              {visibleRecipes.map((r) => {
                const info = t.recipes[r.id];
                const m = masteryMap[r.id];
                const isSelected = r.id === activeRecipe.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      onSoundCue?.('paper');
                      setSelectedId(r.id);
                      if (!r.supportsFriedEgg) {
                        setFriedEgg(false);
                      }
                      if (m.level < 3) {
                        setUseSecretVariant(false);
                      }
                    }}
                    className="text-left cursor-pointer transition-[transform,filter] duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0"
                  >
                    <OrderSlipCard active={isSelected} className="h-full">
                      <div className="flex items-center gap-2.5 p-2.5 pl-4">
                        <PixelDishArt
                          recipeId={r.id}
                          friedEgg={r.supportsFriedEgg && isSelected && friedEgg}
                          className="w-11 h-11 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-body-th text-xs font-extrabold text-[#221812] truncate">
                            {info.name}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold">
                            <span className={`font-body-th ${STATION_INK_COLORS[r.station]}`}>
                              {t.cooking.stationBadges[r.station]}
                            </span>
                            <span className="text-[#8a7558]" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-pixel-num text-[#4a3525]">
                              Lv {m.level}
                            </span>
                          </div>
                        </div>
                      </div>
                    </OrderSlipCard>
                  </button>
                );
              })}
            </div>

            {/* Right: Parchment Prep Sheet + Modifiers & Grab Tray CTA */}
            <div className="md:col-span-6 flex flex-col justify-between gap-3">
              <OrderSlipCard className="p-3.5 pl-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <PixelDishArt
                        recipeId={activeRecipe.id}
                        friedEgg={activeRecipe.supportsFriedEgg && friedEgg}
                        showSteam
                        className="w-14 h-14 shrink-0"
                      />
                      <div>
                        <h3 className="font-th-display text-sm sm:text-base text-[#1f140e]">
                          {recipeText.name}
                        </h3>
                        <p className="font-body-th text-xs font-medium text-[#5c4330]">
                          {recipeText.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="font-pixel-num px-2 py-0.5 bg-[#dcfce7] border border-[#15803d] text-[11px] font-extrabold text-[#14532d] whitespace-nowrap">
                      {t.cooking.freshnessScore(avgFreshness)}
                    </span>
                  </div>

                  {/* Dish Mastery Meter */}
                  <div className="mt-3 p-2 bg-[#eadac0]/85 border border-[#b89f78]">
                    <div className="flex items-center justify-between text-[11px] font-extrabold">
                      <span className="font-body-th flex items-center gap-1 text-[#78350f]">
                        <StarPixelIcon className="w-3.5 h-3.5 text-[#b45309]" />
                        <span>
                          {mastery.level >= 5
                            ? t.cooking.masteryMax
                            : t.cooking.masteryLevel(mastery.level)}
                        </span>
                      </span>
                      <span className="font-pixel-num text-[#5c4330]">
                        {t.cooking.cookedCount(mastery.cookedCount)}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full bg-[#cbb794] border border-[#785c3f]">
                      <div
                        style={{ width: `${xpProgressPct}%` }}
                        className="h-full bg-[#0284c7] transition-all"
                      />
                    </div>
                  </div>

                  {/* 24x24 Ingredient Freshness Row */}
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                    {activeRecipe.ingredients.map((ingId) => {
                      const fresh = freshnessMap[ingId] ?? 95;
                      return (
                        <div
                          key={ingId}
                          className="flex items-center gap-1.5 px-2 py-1 bg-[#fff9eb]/80 border border-[#cbb794] text-[11px] font-bold text-[#221812]"
                        >
                          <PixelIngredientArt
                            ingredientId={ingId}
                            className="w-5 h-5 shrink-0"
                          />
                          <span className="font-body-th truncate flex-1">{t.ingredients[ingId]}</span>
                          <span className="font-pixel-num text-[#15803d] shrink-0">
                            {fresh}%
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Modifiers: Spice Level, Fried Egg, Lv 3+ Secret Variant */}
                  <div className="font-body-th mt-3 space-y-2">
                    {activeRecipe.supportsSpice && (
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-[#7c2d12]">
                          {t.cooking.spiceTitle}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {(['mild', 'medium', 'hellfire'] as const).map((lvl) => (
                            <PixelTactileButton
                              key={lvl}
                              variant={spiceLevel === lvl ? 'amber' : 'wood'}
                              onClick={() => {
                                onSoundCue?.('brass');
                                setSpiceLevel(lvl);
                              }}
                              className="px-2 py-1 text-[11px] flex items-center gap-1"
                            >
                              <ChiliPixelIcon level={lvl} />
                              <span>{t.cooking.spiceLabels[lvl]}</span>
                            </PixelTactileButton>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeRecipe.supportsFriedEgg && (
                      <label className="flex items-center justify-between px-2.5 py-1.5 bg-[#fff9eb]/80 border border-[#b89f78] cursor-pointer transition-colors hover:bg-[#fffdf6]">
                        <span className="text-xs font-extrabold text-[#221812]">
                          {t.cooking.friedEggLabel}
                        </span>
                        <input
                          type="checkbox"
                          checked={friedEgg}
                          onChange={(e) => {
                            onSoundCue?.('brass');
                            setFriedEgg(e.target.checked);
                          }}
                          className="w-4 h-4 accent-[#b45309]"
                        />
                      </label>
                    )}

                    <label
                      className={`flex items-start justify-between gap-2 px-2.5 py-1.5 border ${
                        secretUnlocked
                          ? 'bg-[#fae8ff] border-[#9333ea] cursor-pointer transition-colors hover:bg-[#fdf4ff]'
                          : 'bg-[#eadac0]/60 border-[#b89f78] opacity-80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#581c87]">
                          <FlamePixelIcon className="w-3.5 h-3.5" />
                          <span>
                            {secretUnlocked
                              ? recipeText.secretVariantName
                              : t.cooking.secretVariantLabel}
                          </span>
                        </div>
                        <div className="text-[11px] font-medium text-[#4a3525]">
                          {secretUnlocked
                            ? recipeText.secretVariantDesc
                            : t.cooking.secretLockedHint}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        disabled={!secretUnlocked}
                        checked={secretUnlocked && useSecretVariant}
                        onChange={(e) => {
                          onSoundCue?.('brass');
                          setUseSecretVariant(e.target.checked);
                        }}
                        className="mt-1 w-4 h-4 accent-[#9333ea]"
                      />
                    </label>
                  </div>
                </div>
              </OrderSlipCard>

              {/* Grab Prep Tray Action */}
              <div>
                {!canGrab && (
                  <p className="mb-1.5 text-xs font-bold text-[#fca5a5]">
                    {t.cooking.replaceHandWarning}
                  </p>
                )}
                <PixelTactileButton
                  variant="amber"
                  disabled={!canGrab}
                  onClick={() =>
                    onGrabTray(
                      activeRecipe.id,
                      activeRecipe.supportsSpice ? spiceLevel : 'medium',
                      activeRecipe.supportsFriedEgg ? friedEgg : false,
                      secretUnlocked && useSecretVariant,
                    )
                  }
                  className="w-full min-h-[44px] px-4 py-2 text-sm flex items-center justify-center gap-2"
                >
                  <TrayPixelIcon className="w-4 h-4" />
                  <span>{t.cooking.grabTrayButton}</span>
                </PixelTactileButton>
              </div>
            </div>
          </div>
        </TeakWoodFrame>
      </div>
    </div>
  );
};
