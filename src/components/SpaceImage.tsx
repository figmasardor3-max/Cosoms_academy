import { useState } from 'react';
import { Telescope } from 'lucide-react';

interface SpaceImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SpaceImage({ src, alt, className = '', fallbackLabel }: SpaceImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#131B2E] to-[#1E1B4B] text-slate-300 p-6 text-center ${className}`}
      >
        <Telescope className="w-8 h-8 text-sky-400/80 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-400 max-w-[200px]">
          {fallbackLabel || alt}
        </span>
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
