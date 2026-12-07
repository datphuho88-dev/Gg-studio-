import React, { useState } from 'react';
import { Wallet } from 'lucide-react';

export function MoMoBrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim =
    size === 'sm' ? 'w-8 h-8 rounded-xl text-[9px]' : size === 'lg' ? 'w-12 h-12 rounded-2xl text-[13px]' : 'w-9 h-9 rounded-xl text-[10px]';

  return (
    <div
      className={`${dim} bg-gradient-to-br from-[#A50064] to-[#D82D8B] text-white font-extrabold flex flex-col items-center justify-center leading-[0.95] tracking-tight shrink-0 select-none shadow-sm`}
      aria-hidden="true"
    >
      <span>mo</span>
      <span>mo</span>
    </div>
  );
}

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#A50064]/15 via-rose-100 to-slate-100 flex flex-col items-center justify-center text-[#A50064] p-4`}
        role="img"
        aria-label={alt}
      >
        <Wallet className="w-7 h-7 opacity-75 mb-1.5" />
        {fallbackLabel && (
          <span className="text-xs font-semibold text-center text-slate-700 line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

/**
 * Deterministic crisp SVG QR pattern styled like VietQR / MoMo QR
 */
export function VietQRGraphic({ seed, size = 196 }: { seed: string; size?: number }) {
  const grid = 21;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inTL = r < 7 && c < 7;
    const inTR = r < 7 && c >= grid - 7;
    const inBL = r >= grid - 7 && c < 7;
    return inTL || inTR || inBL;
  };

  const isCenterLogo = (r: number, c: number) => r >= 8 && r <= 12 && c >= 8 && c <= 12;

  const cells: React.ReactElement[] = [];
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (isFinder(r, c) || isCenterLogo(r, c)) continue;
      const bit = ((hash + r * 31 + c * 17 + ((r * c) % 7)) >>> 0) % 11;
      if (bit < 5) {
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c * 10 + 10}
            y={r * 10 + 10}
            width="8.5"
            height="8.5"
            rx="1.8"
            fill="#18181B"
          />
        );
      }
    }
  }

  const drawFinder = (ox: number, oy: number) => (
    <g key={`f-${ox}-${oy}`}>
      <rect x={ox} y={oy} width="70" height="70" rx="14" fill="none" stroke="#A50064" strokeWidth="9" />
      <rect x={ox + 20} y={oy + 20} width="30" height="30" rx="6" fill="#A50064" />
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 230 230"
      className="mx-auto block select-none"
      role="img"
      aria-label="Mã VietQR MoMo"
    >
      <rect width="230" height="230" rx="16" fill="#FFFFFF" />
      {drawFinder(14, 14)}
      {drawFinder(146, 14)}
      {drawFinder(14, 146)}
      {cells}
      {/* Center MoMo emblem */}
      <rect x="92" y="92" width="46" height="46" rx="11" fill="#A50064" />
      <text
        x="115"
        y="112"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        mo
      </text>
      <text
        x="115"
        y="126"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="12"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        mo
      </text>
    </svg>
  );
}
