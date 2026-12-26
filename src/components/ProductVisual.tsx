import { useState } from 'react';
import onCreatineImg from '../assets/images/real/on-creatine.png';
import muscletechCreatineImg from '../assets/images/real/muscletech-creatine.webp';
import dymatizeCreatineImg from '../assets/images/real/dymatize-creatine.jpg';
import onGoldWheyImg from '../assets/images/real/on-gold-whey.png';
import dymatizeIso100Img from '../assets/images/real/dymatize-iso100.png';
import isopureZeroCarbImg from '../assets/images/real/isopure-zero-carb.png';
import c4OriginalImg from '../assets/images/real/c4-original.png';
import ghostLegendImg from '../assets/images/real/ghost-legend.webp';
import onGoldPreImg from '../assets/images/real/on-gold-preworkout.jpg';
import electrolitBottleImg from '../assets/images/real/electrolit-bottle.png';
import nowMagnesiumImg from '../assets/images/real/now-magnesium-glycinate.jpg';
import nordicOmegaImg from '../assets/images/real/nordic-omega3.jpg';
import onZmaImg from '../assets/images/real/on-zma.png';
import comboWheyCreatineImg from '../assets/images/real/combo-whey-creatine.png';

export const STUDIO_IMAGE_MAP: Record<string, string> = {
  '/images/real/on-creatine.png': onCreatineImg,
  '/images/real/muscletech-creatine.webp': muscletechCreatineImg,
  '/images/real/dymatize-creatine.jpg': dymatizeCreatineImg,
  '/images/real/on-gold-whey.png': onGoldWheyImg,
  '/images/real/dymatize-iso100.png': dymatizeIso100Img,
  '/images/real/isopure-zero-carb.png': isopureZeroCarbImg,
  '/images/real/c4-original.png': c4OriginalImg,
  '/images/real/ghost-legend.webp': ghostLegendImg,
  '/images/real/on-gold-preworkout.jpg': onGoldPreImg,
  '/images/real/electrolit-bottle.png': electrolitBottleImg,
  '/images/real/now-magnesium-glycinate.jpg': nowMagnesiumImg,
  '/images/real/nordic-omega3.jpg': nordicOmegaImg,
  '/images/real/on-zma.png': onZmaImg,
  '/images/real/combo-whey-creatine.png': comboWheyCreatineImg,
};

interface ProductVisualProps {
  src: string;
  alt: string;
  label: string;
  sizeLabel?: string;
  className?: string;
  priority?: boolean;
  imageClassName?: string;
}

export function ProductVisual({
  src,
  alt,
  label,
  sizeLabel = '',
  className = '',
  priority = false,
  imageClassName = '',
}: ProductVisualProps) {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resolvedSrc = STUDIO_IMAGE_MAP[src] ?? src;

  if (hasError || !resolvedSrc) {
    return (
      <div
        className={`relative flex items-center justify-center bg-[#F5F2EB] text-xs text-[#57534E] select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-mono uppercase">
          {label}
          {sizeLabel ? ` · ${sizeLabel}` : ''}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F5F2EB] ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={() => setHasError(true)}
        className={`h-full w-full object-contain object-center mix-blend-multiply transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imageClassName}`}
      />
    </div>
  );
}
