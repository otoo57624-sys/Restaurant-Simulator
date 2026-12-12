import React, { useState } from 'react';
import { I18N } from '../data/i18n';
import { RECIPE_BY_ID } from '../data/recipes';
import { useGameStore } from '../state/useGameStore';
import { ChiliPixelIcon, PixelDishArt } from './PixelDishArt';
import { EnamelHudCard, OrderSlipCard, PixelTactileButton } from './PixelFrame';
import { HourglassPixelIcon } from './PixelIcons';
import { UiSoundCue } from './TitleScreen';

interface OrderTicketRailProps {
  readonly onSoundCue?: (cue: UiSoundCue) => void;
}

/**
 * Interactive HUD Live Order Slip Rail styled as authentic ivory Thai street diner
 * order tickets with miniature pixel dishes, spice/egg tags, and urgent patience indicators.
 */
export const OrderTicketRail: React.FC<OrderTicketRailProps> = ({ onSoundCue }) => {
  const language = useGameStore((s) => s.settings.language);
  const liveOrders = useGameStore((s) => s.liveOrders);
  const carried = useGameStore((s) => s.cooking.carried);
  const isOpen = useGameStore((s) => s.hud.isOpen);
  const seatedCount = useGameStore((s) => s.seatedCount);
  const [collapsed, setCollapsed] = useState(false);

  const t = I18N[language];
  const carriedDish = carried?.kind === 'cooked_dish' ? carried : null;

  if (liveOrders.length === 0 && !isOpen && seatedCount === 0) {
    return null;
  }

  if (collapsed) {
    return (
      <div className="pointer-events-auto">
        <PixelTactileButton
          variant="wood"
          onClick={() => {
            onSoundCue?.('paper');
            setCollapsed(false);
          }}
          className="min-h-[36px] px-2.5 py-1 text-[11px] font-bold flex items-center gap-1.5 tabular-nums"
        >
          <span>{t.service.expandOrders(liveOrders.length)}</span>
        </PixelTactileButton>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto w-[216px] sm:w-[248px] flex flex-col gap-1.5">
      <EnamelHudCard
        tone="teak"
        className="flex items-center justify-between gap-2 px-2.5 py-1.5"
      >
        <div className="min-w-0">
          <div className="font-body-th text-[11px] font-bold text-[#fde68a] truncate">
            {t.service.liveOrdersTitle}
          </div>
          {seatedCount > 0 && (
            <div className="font-pixel-num text-[11px] font-semibold text-[#9ef4ff]">
              {t.service.seatedCountBadge(seatedCount)}
            </div>
          )}
        </div>
        <PixelTactileButton
          variant="steel"
          onClick={() => {
            onSoundCue?.('paper');
            setCollapsed(true);
          }}
          className="min-h-[30px] px-2 py-0.5 text-[10px] shrink-0"
        >
          {t.service.collapseOrders}
        </PixelTactileButton>
      </EnamelHudCard>

      {liveOrders.length === 0 ? (
        <div className="font-body-th bg-[#1a182b]/88 border border-[#6b5a42] px-2.5 py-2 text-[11px] font-semibold text-[#e2e8f0] leading-snug">
          {isOpen ? t.service.liveOrdersEmpty : t.service.openDinerHint}
        </div>
      ) : (
        <div className="max-h-[196px] sm:max-h-[280px] overflow-y-auto space-y-2 pr-0.5 pt-1">
          {liveOrders.map((order) => {
            const recipe = RECIPE_BY_ID[order.recipeId];
            const ratio = Math.max(
              0,
              Math.min(1, order.patienceRemaining / Math.max(1, order.patienceMax)),
            );
            const barPct = Math.round(ratio * 100);
            const isUrgent = ratio < 0.3;
            const barColor =
              ratio > 0.55
                ? 'bg-[#16a34a]'
                : ratio >= 0.3
                  ? 'bg-[#d97706]'
                  : 'bg-[#dc2626] animate-pulse';

            const matchesCarried =
              carriedDish !== null &&
              carriedDish.recipeId === order.recipeId &&
              (!recipe.supportsSpice || carriedDish.spiceLevel === order.spiceLevel) &&
              (!recipe.supportsFriedEgg || carriedDish.friedEgg === order.friedEgg);

            return (
              <OrderSlipCard
                key={order.id}
                active={matchesCarried}
                urgent={isUrgent}
                className="p-1.5 pl-4"
              >
                <div className="flex items-start gap-2">
                  <PixelDishArt
                    recipeId={order.recipeId}
                    friedEgg={order.friedEgg}
                    className="w-8 h-8 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold text-[#9a3412]">
                      <span className="font-body-th">{t.service.tableBadge(order.tableNumber)}</span>
                      <span
                        className={`font-pixel-num inline-flex items-center gap-1 ${
                          isUrgent ? 'text-[#dc2626]' : 'text-[#5c4330]'
                        }`}
                      >
                        {isUrgent && (
                          <HourglassPixelIcon className="w-3 h-3 animate-pulse shrink-0" />
                        )}
                        <span>#{order.orderNumber}</span>
                      </span>
                    </div>
                    <div className="font-body-th text-[11px] font-extrabold text-[#1f140e] truncate leading-tight">
                      {t.recipes[order.recipeId].name}
                    </div>
                    <div className="font-body-th mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[#4a3425]">
                      {recipe.supportsSpice && (
                        <span className="inline-flex items-center gap-0.5">
                          <ChiliPixelIcon level={order.spiceLevel} className="w-2.5 h-2.5" />
                          <span>{t.cooking.spiceLabels[order.spiceLevel]}</span>
                        </span>
                      )}
                      {order.friedEgg && (
                        <span className="text-[#b45309]">
                          {recipe.supportsSpice ? `· ${t.service.eggShort}` : t.service.eggShort}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-[#d6c5a7] border border-[#785c3f]">
                      <div
                        style={{ width: `${barPct}%` }}
                        className={`h-full transition-all duration-150 ${barColor}`}
                      />
                    </div>
                  </div>
                </div>
              </OrderSlipCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
