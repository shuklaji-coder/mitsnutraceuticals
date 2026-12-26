import React, { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  conceptLabel?: boolean;
  conceptPosition?: 'bottom-left' | 'bottom-right';
  badgeText?: string;
}

/**
 * Zero-CLS image container with lazy loading, concept-visual labelling,
 * and an editorial gradient fallback if an image asset is unavailable.
 */
export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  aspectClass = 'aspect-square',
  className = '',
  imgClassName = '',
  priority = false,
  conceptLabel = false,
  conceptPosition = 'bottom-left',
  badgeText,
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#DCE5DC]/70 via-[#EFEAE0] to-[#F7F4ED] ${aspectClass} ${className}`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${imgClassName}`}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#DCE5DC] via-[#F7F4ED] to-[#EFEAE0] p-6 text-center"
        >
          <div className="mb-3 h-10 w-10 rounded-full border border-[#0F3D2E]/20 bg-[#0F3D2E]/5" />
          <span className="font-serif text-sm text-[#0F3D2E]">Mits Clinical Visual</span>
          <span className="mt-1 text-xs text-[#46544E]">Image asset unavailable</span>
        </div>
      )}

      {conceptLabel && (
        <span
          className={`pointer-events-none absolute bottom-3 ${
            conceptPosition === 'bottom-right' ? 'right-3' : 'left-3'
          } inline-flex items-center gap-1.5 rounded-full border border-[#14201B]/10 bg-[#F7F4ED]/92 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#14201B] backdrop-blur-sm`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#B8934A]" aria-hidden="true" />
          Concept image
        </span>
      )}

      {badgeText && (
        <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full border border-[#14201B]/10 bg-[#F7F4ED]/92 px-2.5 py-0.5 text-[10px] font-medium text-[#0F3D2E] backdrop-blur-sm">
          {badgeText}
        </span>
      )}
    </div>
  );
};
