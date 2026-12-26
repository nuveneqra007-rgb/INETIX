import { useState } from 'react';
import creatine200Img from '../assets/images/creatine-200-mesh.jpg';
import creatineProImg from '../assets/images/creatine-pro-reserve.jpg';
import wheyIsolateImg from '../assets/images/whey-isolate-cfm.jpg';
import preKineticImg from '../assets/images/pre-kinetic-clinical.jpg';
import electrolytesImg from '../assets/images/electro-hydrate.jpg';
import magnesiumImg from '../assets/images/magnesium-glycinate.jpg';
import heroObsidianImg from '../assets/images/hero-creatine-obsidian.jpg';
import heroEditorialImg from '../assets/images/editorial/01_hero_editorial_kinetix.jpg';
import macroPowderImg from '../assets/images/editorial/02_macro_powder_200mesh.jpg';
import athleteEditorialImg from '../assets/images/editorial/03_athlete_strength_editorial.jpg';
import hydrationStoneImg from '../assets/images/editorial/04_lifestyle_hydration_stone.jpg';
import recoveryNightImg from '../assets/images/editorial/05_lifestyle_recovery_night.jpg';
import comboFamilyImg from '../assets/images/editorial/06_combo_family_pedestal.jpg';

export const STUDIO_IMAGE_MAP: Record<string, string> = {
  '/images/creatine-200-mesh.webp': creatine200Img,
  '/images/creatine-pro-reserve.webp': creatineProImg,
  '/images/whey-isolate-cfm.webp': wheyIsolateImg,
  '/images/pre-kinetic-clinical.webp': preKineticImg,
  '/images/electro-hydrate.webp': electrolytesImg,
  '/images/magnesium-glycinate.webp': magnesiumImg,
  '/images/hero-creatine-obsidian.webp': heroObsidianImg,
  '/images/editorial/hero.jpg': heroEditorialImg,
  '/images/editorial/macro-powder.jpg': macroPowderImg,
  '/images/editorial/athlete.jpg': athleteEditorialImg,
  '/images/editorial/hydration.jpg': hydrationStoneImg,
  '/images/editorial/recovery-night.jpg': recoveryNightImg,
  '/images/editorial/combo-family.jpg': comboFamilyImg,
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
  sizeLabel = '500g',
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
          {label} · {sizeLabel}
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
        className={`h-full w-full object-cover object-center transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imageClassName}`}
      />
    </div>
  );
}
