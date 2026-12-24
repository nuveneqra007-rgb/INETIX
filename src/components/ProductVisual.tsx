import { useState } from 'react';
import creatine300Img from '../assets/images/creatine_300_1798133989158.jpg';
import creatine500Img from '../assets/images/creatine_500_1798133988737.jpg';
import wheyIsolateImg from '../assets/images/whey_isolate_1798133992366.jpg';
import preworkoutImg from '../assets/images/preworkout_1798133990496.jpg';
import electrolytesImg from '../assets/images/electrolytes_1798133993334.jpg';

const STUDIO_IMAGE_MAP: Record<string, string> = {
  '/images/creatine-300.webp': creatine300Img,
  '/images/creatine-500.webp': creatine500Img,
  '/images/whey-isolate.webp': wheyIsolateImg,
  '/images/preworkout.webp': preworkoutImg,
  '/images/electrolytes.webp': electrolytesImg,
};

interface ProductVisualProps {
  src: string;
  alt: string;
  label: string;
  sublabel?: string;
  sizeLabel?: string;
  className?: string;
  priority?: boolean;
}

export function ProductVisual({
  src,
  alt,
  label,
  sublabel = 'GRADO CLÍNICO',
  sizeLabel = '500g',
  className = '',
  priority = false,
}: ProductVisualProps) {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = STUDIO_IMAGE_MAP[src] ?? src;

  if (hasError || !resolvedSrc) {
    return (
      <div
        className={`relative flex items-center justify-center bg-[#EFEFEA] select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 280 220"
          className="h-4/5 w-4/5 max-h-[210px] max-w-[260px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Subtle plinth */}
          <rect x="44" y="182" width="192" height="10" rx="2" fill="#E2E2DC" />
          {/* Lid */}
          <rect x="92" y="34" width="96" height="22" rx="4" fill="#181A1F" />
          <line x1="92" y1="45" x2="188" y2="45" stroke="#2D3139" strokeWidth="1" />
          {/* Neck */}
          <rect x="98" y="56" width="84" height="6" fill="#D9D9D2" />
          {/* Canister Body */}
          <rect
            x="84"
            y="62"
            width="112"
            height="120"
            rx="8"
            fill="#FFFFFF"
            stroke="#D6D6CF"
            strokeWidth="1.5"
          />
          {/* Clinical accent rule */}
          <rect x="85" y="80" width="110" height="4" fill="#0F766E" />
          {/* Minimal typography */}
          <text
            x="140"
            y="108"
            textAnchor="middle"
            fill="#111214"
            fontSize="12"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
            letterSpacing="0.12em"
          >
            KINETIX
          </text>
          <text
            x="140"
            y="124"
            textAnchor="middle"
            fill="#52555A"
            fontSize="8"
            fontWeight="500"
            fontFamily="JetBrains Mono, monospace"
          >
            {label.slice(0, 18).toUpperCase()}
          </text>
          <line x1="104" y1="138" x2="176" y2="138" stroke="#E4E4DF" strokeWidth="1" />
          <text
            x="140"
            y="156"
            textAnchor="middle"
            fill="#0F766E"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            {sizeLabel}
          </text>
          <text
            x="140"
            y="170"
            textAnchor="middle"
            fill="#7A7D82"
            fontSize="6.5"
            fontFamily="JetBrains Mono, monospace"
          >
            {sublabel}
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#EFEFEA] ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setHasError(true)}
        className="h-full w-full object-cover object-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
      />
    </div>
  );
}
