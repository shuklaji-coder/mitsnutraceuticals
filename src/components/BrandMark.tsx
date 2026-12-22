import React from 'react';

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Custom editorial botanical-clinical emblem for Mits Nutraceuticals.
 * Matches the #0F3D2E forest green, #B8934A warm gold, and #F7F4ED ivory palette.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', inverted = false }) => {
  const primary = inverted ? '#F7F4ED' : '#0F3D2E';
  const accent = '#B8934A';

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-3 ${className}`}>
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-7 w-7 shrink-0 sm:h-[34px] sm:w-[34px]"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          stroke={primary}
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        <path
          d="M9.5 25V12.5C9.5 11.4 10.75 10.8 11.6 11.5L18 16.8L24.4 11.5C25.25 10.8 26.5 11.4 26.5 12.5V25"
          stroke={primary}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="23.5" r="2.2" fill={accent} />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`whitespace-nowrap font-serif text-[15px] font-medium tracking-tight sm:text-[18px] ${
            inverted ? 'text-[#F7F4ED]' : 'text-[#14201B]'
          }`}
        >
          Mits Nutraceuticals
        </span>
        <span
          className={`mt-1 hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.18em] sm:block ${
            inverted ? 'text-[#DCE5DC]/80' : 'text-[#46544E]'
          }`}
        >
          Clinical Nutrition · Est. 2013
        </span>
      </div>
    </div>
  );
};
