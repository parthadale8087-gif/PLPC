'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface PlpcBrandLogoProps {
  href?: string;
  compact?: boolean;
  darkSurface?: boolean;
}

/**
 * Renders the user-provided original PLPC logo image from /images/plpc-logo.png.
 * Never generates or substitutes an invented graphic emblem if the logo image
 * has not yet been placed in public/images/plpc-logo.png.
 */
export function PlpcBrandLogo({
  href = '/',
  compact = false,
  darkSurface = false,
}: PlpcBrandLogoProps) {
  const [imageMissing, setImageMissing] = useState(false);

  const inner = (
    <div className="flex items-center gap-3">
      {!imageMissing ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/images/plpc-logo.png"
          alt="PRIME LATUR PATTERN CLASSES (PLPC) Original Logo"
          className={compact ? 'h-9 w-auto object-contain' : 'h-11 w-auto object-contain'}
          onError={() => setImageMissing(true)}
        />
      ) : (
        <div
          className={`flex items-center justify-center rounded-md border px-2.5 py-1.5 text-xs font-bold tracking-wider ${
            darkSurface
              ? 'border-amber-500/50 bg-slate-800 text-white'
              : 'border-red-700 bg-red-50 text-red-800'
          }`}
          title="Place your official logo at public/images/plpc-logo.png"
        >
          PLPC
        </div>
      )}

      <div className="leading-tight">
        <div
          className={`font-bold tracking-tight ${
            compact ? 'text-sm' : 'text-sm sm:text-base'
          } ${darkSurface ? 'text-white' : 'text-slate-900'}`}
        >
          PRIME LATUR PATTERN CLASSES
        </div>
        <div
          className={`text-[11px] font-semibold tracking-wide uppercase ${
            darkSurface ? 'text-amber-300' : 'text-red-700'
          }`}
        >
          Foundation · JEE · NEET · MHT-CET
        </div>
      </div>
    </div>
  );

  if (!href) return inner;
  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {inner}
    </Link>
  );
}
