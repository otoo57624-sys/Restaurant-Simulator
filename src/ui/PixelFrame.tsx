import React from 'react';

interface PixelFrameProps {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly variant?: 'teak' | 'brass' | 'steel';
  readonly animateEntrance?: boolean;
  readonly closing?: boolean;
}

/**
 * Handcrafted 16-bit Teakwood & Hammered Brass / Steel pixel-art frame.
 * Features multi-tone wood bevels, corner brass rivets, spring pop-in/out, and crisp pixel drop shadows.
 */
export const TeakWoodFrame: React.FC<PixelFrameProps> = ({
  children,
  className = '',
  variant = 'teak',
  animateEntrance = true,
  closing = false,
}) => {
  const outerBorder =
    variant === 'steel'
      ? 'border-[#94a3b8] bg-[#171c2b]'
      : variant === 'brass'
        ? 'border-[#f59e0b] bg-[#241610]'
        : 'border-[#c27838] bg-[#261610]';

  const innerRing =
    variant === 'steel'
      ? 'shadow-[inset_0_0_0_2px_#334155,inset_0_3px_0_rgba(226,232,240,0.22),inset_0_-3px_0_rgba(9,8,20,0.75),0_6px_0_#090814,0_14px_32px_rgba(0,0,0,0.82)]'
      : 'shadow-[inset_0_0_0_3px_#4a2c1d,inset_0_0_0_5px_#1a0e09,inset_0_3px_0_rgba(255,224,166,0.22),0_6px_0_#090814,0_16px_36px_rgba(0,0,0,0.86)]';

  const animClass = closing
    ? 'animate-pixel-modal-out'
    : animateEntrance
      ? 'animate-pixel-modal-in'
      : '';

  return (
    <div
      className={`relative border-2 ${outerBorder} ${innerRing} ${animClass} ${className}`}
      style={{
        backgroundImage:
          variant === 'steel'
            ? 'repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 6px)'
            : 'repeating-linear-gradient(0deg, rgba(82,49,32,0.24) 0px, rgba(82,49,32,0.24) 2px, rgba(31,17,11,0.18) 2px, rgba(31,17,11,0.18) 6px)',
      }}
    >
      {/* Engraved top brass rim highlight */}
      <div
        className="pointer-events-none absolute top-0 left-3 right-3 h-[1px] bg-gradient-to-r from-transparent via-[#fef3c7]/35 to-transparent"
        aria-hidden="true"
      />
      {/* Hammered Brass Corner Brackets & Rivets */}
      <svg
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute -top-0.5 -left-0.5 w-3.5 h-3.5"
        aria-hidden="true"
      >
        <path fill="#92400e" d="M0 0h10v3H3v7H0V0z" />
        <path fill="#fbbf24" d="M1 1h8v1H2v7H1V1z" />
        <path fill="#fef3c7" d="M2 2h2v2H2V2z" />
      </svg>
      <svg
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute -top-0.5 -right-0.5 w-3.5 h-3.5"
        aria-hidden="true"
      >
        <path fill="#92400e" d="M2 0h10v10H9V3H2V0z" />
        <path fill="#fbbf24" d="M3 1h8v8h-1V2H3V1z" />
        <path fill="#fef3c7" d="M8 2h2v2H8V2z" />
      </svg>
      <svg
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-3.5 h-3.5"
        aria-hidden="true"
      >
        <path fill="#92400e" d="M0 2h3v7h7v3H0V2z" />
        <path fill="#d97706" d="M1 3h1v7h7v1H1V3z" />
        <path fill="#fbbf24" d="M2 8h2v2H2V8z" />
      </svg>
      <svg
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5"
        aria-hidden="true"
      >
        <path fill="#92400e" d="M9 2h3v10H2V9h7V2z" />
        <path fill="#d97706" d="M10 3h1v8H3v-1h7V3z" />
        <path fill="#fbbf24" d="M8 8h2v2H8V8z" />
      </svg>

      {children}
    </div>
  );
};

interface OrderSlipCardProps {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly active?: boolean;
  readonly urgent?: boolean;
}

/**
 * Weathered Thai street-diner order ticket parchment with steel clip notch,
 * perforated tear top, classic ruled blue ink lines, idle paper sway, and urgent crimson glow.
 */
export const OrderSlipCard: React.FC<OrderSlipCardProps> = ({
  children,
  className = '',
  active = false,
  urgent = false,
}) => {
  const borderStyle = urgent
    ? 'border-[#ef4444] shadow-[inset_0_0_0_2px_#fca5a5,0_4px_0_#090814,0_0_14px_rgba(239,68,68,0.48)] animate-slip-sway'
    : active
      ? 'border-[#fbbf24] shadow-[inset_0_0_0_2px_#b45309,0_4px_0_#090814] animate-paper-idle'
      : 'border-[#5c4734] shadow-[inset_0_2px_0_#fff9eb,inset_0_-2px_0_#cbb794,0_3px_0_#090814] animate-paper-idle';

  return (
    <div
      className={`relative border-2 animate-slip-in transition-transform duration-150 ${borderStyle} bg-[#f5ebd6] text-[#221812] ${className}`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, transparent 0px, transparent 18px, rgba(59, 130, 246, 0.14) 18px, rgba(59, 130, 246, 0.14) 19px)',
      }}
    >
      {/* Brushed steel ticket rail clip */}
      <div
        className="mx-auto -mt-1.5 h-2 w-7 border border-[#090814] bg-[#94a3b8] shadow-[inset_0_1px_0_#f8fafc]"
        aria-hidden="true"
      />
      {/* Perforated ticket top strip */}
      <div
        className="mt-0.5 h-1.5 w-full border-b border-dashed border-[#b89f78] bg-[#eadac0]"
        aria-hidden="true"
      />
      {/* Vertical red receipt margin line */}
      <div
        className="pointer-events-none absolute top-2 bottom-0 left-3 w-[1px] bg-[#dc2626]/25"
        aria-hidden="true"
      />
      <div className="relative">{children}</div>
    </div>
  );
};

interface EnamelBadgeProps {
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly tone?: 'steel' | 'amber' | 'teal' | 'crimson' | 'teak';
}

/**
 * Enamel & brushed-steel / teakwood 16-bit HUD container with 2px pixel highlight & recessed bottom shadow.
 */
export const EnamelHudCard: React.FC<EnamelBadgeProps> = ({
  children,
  className = '',
  tone = 'steel',
}) => {
  const toneClass =
    tone === 'teak'
      ? 'bg-[#241610]/95 border-[#c27838] shadow-[inset_0_2px_0_rgba(255,224,166,0.22),inset_0_-2px_0_rgba(20,10,6,0.82),0_3px_0_#090814]'
      : tone === 'amber'
        ? 'bg-[#2a1a12]/95 border-[#d97706] shadow-[inset_0_2px_0_rgba(254,243,199,0.28),inset_0_-2px_0_rgba(69,26,3,0.75),0_3px_0_#090814]'
        : tone === 'teal'
          ? 'bg-[#0e222e]/95 border-[#38bdf8] shadow-[inset_0_2px_0_rgba(186,230,253,0.25),inset_0_-2px_0_rgba(8,47,73,0.75),0_3px_0_#090814]'
          : tone === 'crimson'
            ? 'bg-[#36131a]/95 border-[#f87171] shadow-[inset_0_2px_0_rgba(254,202,202,0.25),inset_0_-2px_0_rgba(69,10,10,0.75),0_3px_0_#090814]'
            : 'bg-[#1a182b]/92 border-[#766a96] shadow-[inset_0_2px_0_rgba(255,243,196,0.16),inset_0_-2px_0_rgba(9,8,20,0.72),0_3px_0_#090814]';

  return (
    <div className={`border-2 ${toneClass} ${className}`}>
      {children}
    </div>
  );
};

interface PixelTactileButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: 'amber' | 'cyan' | 'crimson' | 'wood' | 'steel' | 'emerald';
}

/**
 * Tactile 16-bit pixel button with 3px bottom lip, hover shimmer sweep, focus ring, and physical press-down.
 */
export const PixelTactileButton: React.FC<PixelTactileButtonProps> = ({
  children,
  className = '',
  variant = 'amber',
  disabled,
  ...rest
}) => {
  const palette = disabled
    ? 'bg-[#221c33] border-[#42385e] text-[#70678f] shadow-[0_2px_0_#090814] cursor-not-allowed'
    : variant === 'cyan'
      ? 'shimmer-btn bg-[#0891b2] hover:bg-[#06b6d4] hover:brightness-110 border-[#a5f3fc] text-[#06131a] shadow-[inset_0_2px_0_rgba(255,255,255,0.42),inset_0_-2px_0_rgba(14,116,144,0.65),0_3px_0_#090814] active:translate-y-[3px] active:shadow-none cursor-pointer'
      : variant === 'crimson'
        ? 'shimmer-btn bg-[#b91c1c] hover:bg-[#dc2626] hover:brightness-110 border-[#fecaca] text-[#fff5f5] shadow-[inset_0_2px_0_rgba(255,255,255,0.35),inset_0_-2px_0_rgba(127,29,29,0.65),0_3px_0_#090814] active:translate-y-[3px] active:shadow-none cursor-pointer'
        : variant === 'emerald'
          ? 'shimmer-btn bg-[#15803d] hover:bg-[#16a34a] hover:brightness-110 border-[#bbf7d0] text-[#f0fdf4] shadow-[inset_0_2px_0_rgba(255,255,255,0.35),inset_0_-2px_0_rgba(20,83,45,0.65),0_3px_0_#090814] active:translate-y-[3px] active:shadow-none cursor-pointer'
          : variant === 'wood'
            ? 'shimmer-btn bg-[#4e2d1d] hover:bg-[#613925] hover:brightness-110 border-[#b77c4c] text-[#fef3c7] shadow-[inset_0_2px_0_rgba(255,224,166,0.22),inset_0_-2px_0_rgba(28,15,10,0.7),0_3px_0_#090814] active:translate-y-[3px] active:shadow-none cursor-pointer'
            : variant === 'steel'
              ? 'shimmer-btn bg-[#2a2742] hover:bg-[#3a365c] hover:brightness-110 border-[#8178a8] text-[#f5efe6] shadow-[inset_0_2px_0_rgba(255,255,255,0.22),inset_0_-2px_0_rgba(9,8,20,0.65),0_3px_0_#090814] active:translate-y-[3px] active:shadow-none cursor-pointer'
              : 'shimmer-btn bg-[#e5891c] hover:bg-[#f59e0b] hover:brightness-110 border-[#fef3c7] text-[#1a0d04] shadow-[inset_0_2px_0_rgba(255,255,255,0.48),inset_0_-2px_0_rgba(146,64,14,0.6),0_3px_0_#090814] active:translate-y-[3px] active:shadow-none cursor-pointer';

  return (
    <button
      type="button"
      disabled={disabled}
      className={`border-2 font-body-th font-bold transition-[transform,filter,background-color] duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fef3c7] ${palette} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

