import React from 'react';

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/**
 * Official Mits Nutraceuticals Pvt. Ltd. logo lockup.
 * Uses a warm ivory badge on inverted (dark) surfaces so the tagline and leaf outlines stay crisp.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = '', inverted = false }) => {
  if (inverted) {
    return (
      <div
        className={`inline-flex items-center rounded-[16px] bg-[#F7F4ED] px-3.5 py-2 shadow-[0_10px_28px_-12px_rgba(0,0,0,0.45)] ring-1 ring-[#F7F4ED]/25 ${className}`}
      >
        <img
          src="/images/mits-logo.webp"
          alt="Mits Nutraceuticals Pvt. Ltd. — Company Which Promotes Wellness"
          width={944}
          height={171}
          className="h-9 w-auto object-contain sm:h-11"
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center ${className}`}>
      <img
        src="/images/mits-logo.webp"
        alt="Mits Nutraceuticals Pvt. Ltd. — Company Which Promotes Wellness"
        width={944}
        height={171}
        className="h-7 w-auto object-contain sm:h-9 md:h-10"
      />
    </div>
  );
};
