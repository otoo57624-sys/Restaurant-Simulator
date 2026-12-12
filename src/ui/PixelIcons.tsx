import React from 'react';

interface IconProps {
  readonly className?: string;
}

export const GearPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M6 1h4v2h1v1h2V3h2v3h-1v1h1v2h-1v1h1v3h-2v-1h-2v1h-1v2H6v-2H5v-1H3v1H1v-3h1V9H1V7h1V6H1V3h2v1h2V3h1V1zm1 4v1H6v4h1v1h2v-1h1V6H9V5H7z"
    />
  </svg>
);

export const ClockPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2V1zm1 2v1H4v2H3v4h1v2h2v1h4v-1h2v-2h1V6h-1V4h-2V3H6zm1 2h2v3h2v2H7V5z"
    />
  </svg>
);

export const MoonPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M7 1h4v1H9v2H8v4h1v2h2v2h3v1h-2v1H6v-1H4v-1H3v-2H2V6h1V4h1V3h2V2h1V1z"
    />
  </svg>
);

export const CoinPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="#fbbf24"
      d="M5 1h6v1h2v2h1v8h-1v2h-2v1H5v-1H3v-2H2V4h1V2h2V1z"
    />
    <path
      fill="#fef3c7"
      d="M6 3h4v1H5v1H4v6h1v1h5v1H5v-1H4v-1H3V5h1V4h2V3z"
    />
    <path fill="#b45309" d="M7 5h2v6H7V5z" />
  </svg>
);

export const StarPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="#38bdf8"
      d="M7 1h2v4h4v2h-3v2h1v4H9v-2H7v2H5V9h1V7H3V5h4V1z"
    />
    <path fill="#bae6fd" d="M7 3h2v3h2v1H9v2H7V7H5V6h2V3z" />
  </svg>
);

export const SoundPixelIcon: React.FC<IconProps & { readonly muted?: boolean }> = ({
  className = 'w-4 h-4',
  muted = false,
}) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="currentColor" d="M2 5h3l3-3h2v12H8l-3-3H2V5z" />
    {muted ? (
      <path fill="#f87171" d="M11 5h1v1h1v1h1V5h1v2h-1v2h1v2h-1V9h-1v1h-1v1h-1V9h1V7h-1V5z" />
    ) : (
      <path fill="currentColor" d="M11 5h1v6h-1V5zm2-2h1v10h-1V3z" />
    )}
  </svg>
);

export const SpeedPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M2 3h2v2h2v2h2v2H6v2H4v2H2V3zm6 0h2v2h2v2h2v2h-2v2h-2v2H8V3z"
    />
  </svg>
);

export const ActionPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M4 2h8v2H4V2zm-2 2h2v8H2V4zm10 0h2v8h-2V4zm-8 8h8v2H4v-2zm2-6h4v1H6v1h3v1H6v1h4v1H5V5h1v1z"
    />
  </svg>
);

export const ClosePixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M3 3h2v2h2v2h2V5h2V3h2v2h-2v2H9v2h2v2h2v2h-2v-2H9V9H7v2H5v2H3v-2h2V9h2V7H5V5H3V3z"
    />
  </svg>
);

export const HourglassPixelIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="#7c2d12" d="M3 1h10v2H3V1zm0 12h10v2H3v-2z" />
    <path fill="#e2e8f0" d="M4 3h8v2h-1v2H9v2h2v2h1v2H4v-2h1V9h2V7H5V5H4V3z" />
    <path fill="#f59e0b" d="M5 4h6v1H9v1H7V5H5V4zm2 6h2v1h2v2H5v-2h2v-1z" />
  </svg>
);

export const PaperSlipPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="#f5ebd6" d="M3 2h10v12l-2-1-2 1-2-1-2 1-2-1V2z" />
    <path fill="#94a3b8" d="M5 1h6v2H5V1z" />
    <path fill="#4a3728" d="M5 5h6v1H5V5zm0 2h6v1H5V7zm0 2h4v1H5V9z" />
  </svg>
);

export const SunPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path
      fill="#fbbf24"
      d="M7 1h2v2H7V1zm0 12h2v2H7v-2zM1 7h2v2H1V7zm12 0h2v2h-2V7zM3 3h2v2H3V3zm8 0h2v2h-2V3zM3 11h2v2H3v-2zm8 0h2v2h-2v-2z"
    />
    <path fill="#f59e0b" d="M5 4h6v1h1v6h-1v1H5v-1H4V5h1V4z" />
    <path fill="#fef3c7" d="M6 5h4v1h1v4h-1v1H6v-1H5V6h1V5z" />
  </svg>
);

export const LanternPixelIcon: React.FC<IconProps> = ({ className = 'w-5 h-7' }) => (
  <svg viewBox="0 0 16 22" shapeRendering="crispEdges" className={className} aria-hidden="true">
    {/* Hanging wire & top cap */}
    <path fill="#94a3b8" d="M7 0h2v2H7V0z" />
    <path fill="#f59e0b" d="M5 2h6v2H5V2z" />
    {/* Crimson paper lantern body */}
    <path fill="#b91c1c" d="M3 4h10v1h1v7h-1v1H3v-1H2V5h1V4z" />
    {/* Ribbed horizontal bands */}
    <path fill="#7f1d1d" d="M2 7h12v1H2V7zm0 3h12v1H2v-1z" />
    {/* Warm inner candle glow */}
    <path fill="#fbbf24" d="M5 5h6v7H5V5z" />
    <path fill="#fef3c7" d="M6 6h4v5H6V6z" />
    {/* Bottom brass cap & tassel */}
    <path fill="#f59e0b" d="M5 13h6v2H5v-2z" />
    <path fill="#dc2626" d="M7 15h2v5H7v-5zm-1 3h1v3H6v-3zm3 0h1v3H9v-3z" />
  </svg>
);

export const TrayPixelIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <path fill="#94a3b8" d="M1 9h14v2H1V9z" />
    <path fill="#cbd5e1" d="M2 8h12v1H2V8z" />
    <path fill="#475569" d="M2 11h12v1H2v-1z" />
    <path fill="#f59e0b" d="M4 12h2v1H4v-1zm6 0h2v1h-2v-1z" />
  </svg>
);


