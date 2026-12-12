import React, { useEffect, useRef } from 'react';
import { IngredientId } from '../data/ingredients';
import { RECIPE_BY_ID, RecipeId, SpiceLevel } from '../data/recipes';
import { pixelFoodCache } from '../rendering/PixelFoodRenderer';

interface DishArtProps {
  readonly recipeId: RecipeId;
  readonly friedEgg?: boolean;
  readonly showSteam?: boolean;
  readonly className?: string;
}

/**
 * Displays a crisp 48x48 multi-tone 16-bit pixel-art food portrait
 * rendered onto a pixelated canvas buffer with optional animated steam.
 */
export const PixelDishArt: React.FC<DishArtProps> = ({
  recipeId,
  friedEgg = false,
  showSteam = false,
  className = 'w-12 h-12',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isHot = RECIPE_BY_ID[recipeId].station !== 'drink';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 48, 48);
    const sprite = pixelFoodCache.getDishCanvas(recipeId, friedEgg);
    ctx.drawImage(sprite, 0, 0);
  }, [recipeId, friedEgg]);

  return (
    <div className={`relative inline-block shrink-0 ${className}`}>
      <canvas
        ref={canvasRef}
        width={48}
        height={48}
        className="pixelated block w-full h-full"
        aria-hidden="true"
      />
      {showSteam && isHot && (
        <svg
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          className="pointer-events-none absolute -top-1.5 left-1/4 w-1/2 h-1/2 opacity-80 animate-bounce"
          aria-hidden="true"
        >
          <path fill="#fffbeb" d="M4 10h1V6H4v4zm4 1h1V5H8v6zm4-1h1V7h-1v3z" />
        </svg>
      )}
    </div>
  );
};

interface IngredientArtProps {
  readonly ingredientId: IngredientId;
  readonly className?: string;
}

export const PixelIngredientArt: React.FC<IngredientArtProps> = ({
  ingredientId,
  className = 'w-6 h-6',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 24, 24);
    const sprite = pixelFoodCache.getIngredientCanvas(ingredientId);
    ctx.drawImage(sprite, 0, 0);
  }, [ingredientId]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={24}
      className={`pixelated inline-block shrink-0 ${className}`}
      aria-hidden="true"
    />
  );
};

interface IconProps {
  readonly className?: string;
}

export const FlamePixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="#ef4444" d="M7 1h2v2h2v2h2v5h-1v2h-2v2H6v-2H4v-2H3V6h2V4h2V1z" />
    <path fill="#f97316" d="M7 3h2v3h2v4h-1v2H6v-2H5V6h2V3z" />
    <path fill="#fde047" d="M7 6h2v4H7V6zm0 4h3v2H7v-2z" />
  </svg>
);

export const AromaPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="#fde047" d="M4 2h2v3H5v3H4V2zm4 1h2v3H9v4H8V3zm4 0h2v3h-1v3h-1V3z" />
    <path fill="#fbbf24" d="M2 11h12v2H2v-2zm2 2h8v1H4v-1z" />
  </svg>
);

export const TrayPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="#090814" d="M1 5h14v7H1V5z" />
    <path fill="#94a3b8" d="M2 6h12v5H2V6z" />
    <path fill="#cbd5e1" d="M3 7h10v3H3V7z" />
    <path fill="#d97a73" d="M4 7h3v2H4V7z" />
    <path fill="#22c55e" d="M8 7h2v2H8V7z" />
    <path fill="#ef4444" d="M11 7h1v2h-1V7z" />
  </svg>
);

export const BellPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="#fbbf24" d="M6 2h4v2H6V2zM4 4h8v5H4V4zM2 9h12v2H2V9z" />
    <path fill="#fef3c7" d="M5 5h2v3H5V5z" />
    <path fill="#b45309" d="M6 12h4v2H6v-2z" />
  </svg>
);

export const ChiliPixelIcon: React.FC<IconProps & { readonly level: SpiceLevel }> = ({
  className = 'w-3.5 h-3.5',
  level,
}) => {
  const color = level === 'hellfire' ? '#ef4444' : level === 'medium' ? '#f97316' : '#4ade80';
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <path fill="#22c55e" d="M9 2h3v2H9V2z" />
      <path fill={color} d="M7 4h4v3h-1v3H8v2H5v2H3v-2h2v-2h1V7h1V4z" />
    </svg>
  );
};

export const RankStampBadge: React.FC<{
  readonly rank: 'S' | 'A' | 'B' | 'C';
  readonly score: number;
}> = ({ rank, score }) => {
  const style =
    rank === 'S'
      ? 'border-[#b45309] bg-[#fef3c7] text-[#92400e] shadow-[inset_0_0_0_2px_#f59e0b,0_3px_0_#090814]'
      : rank === 'A'
        ? 'border-[#0e7490] bg-[#e0f2fe] text-[#0c4a6e] shadow-[inset_0_0_0_2px_#38bdf8,0_3px_0_#090814]'
        : rank === 'B'
          ? 'border-[#15803d] bg-[#dcfce7] text-[#14532d] shadow-[inset_0_0_0_2px_#4ade80,0_3px_0_#090814]'
          : 'border-[#b91c1c] bg-[#fee2e2] text-[#7f1d1d] shadow-[inset_0_0_0_2px_#f87171,0_3px_0_#090814]';

  return (
    <div
      className={`px-3 py-1.5 border-2 font-extrabold tracking-wider -rotate-2 ${style}`}
    >
      <span className="font-display text-lg leading-none">{rank}</span>
      <span className="font-pixel-num ml-2 text-xs font-bold">{score}/100</span>
    </div>
  );
};

