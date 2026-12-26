import { useCallback, useEffect, useRef, useState } from 'react';

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}

function isFinePointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches)
  );
}

/**
 * Smoothly interpolates numeric values with an ease-out cubic curve (220ms)
 * for odometer prices, combo totals, and savings. Respects reduced motion.
 */
export function useAnimatedNumber(target: number, durationMs = 220): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startValue = currentRef.current;
    const delta = target - startValue;
    if (Math.abs(delta) < 0.001) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    if (prefersReducedMotion()) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = startValue + delta * eased;
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = target;
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

/**
 * Observes once when an element enters the viewport.
 */
export function useInViewOnce<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/**
 * Returns normalized page scroll progress (0..1) via rAF for the Navbar kinetic progress line.
 */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return progress;
}

/**
 * Subtle GPU vertical scroll parallax (±maxOffset px) relative to viewport center.
 */
export function useParallax<T extends HTMLElement>(maxOffset = 16) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const node = ref.current;
    if (!node) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerRatio = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const clamped = Math.max(-1, Math.min(1, centerRatio));
      const y = clamped * maxOffset;
      node.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      node.style.transform = '';
    };
  }, [maxOffset]);

  return ref;
}

/**
 * Scroll-velocity reactive continuous marquee (rAF GPU translate3d, smoothly boosts on scroll).
 */
export function useVelocityMarquee(baseSpeedPxPerSec = 52) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    let offset = 0;
    let boost = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let rafId = 0;

    const onScroll = () => {
      const curr = window.scrollY;
      const delta = Math.abs(curr - lastScrollY);
      lastScrollY = curr;
      boost = Math.min(260, boost + delta * 2.4);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Smooth exponential decay on velocity boost
      boost *= Math.pow(0.06, dt);
      if (boost < 0.2) boost = 0;

      if (!pausedRef.current) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          offset += (baseSpeedPxPerSec + boost) * dt;
          if (offset >= halfWidth) offset -= halfWidth;
          track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      track.style.transform = '';
    };
  }, [baseSpeedPxPerSec]);

  const setPaused = useCallback((paused: boolean) => {
    pausedRef.current = paused;
  }, []);

  return { trackRef, setPaused };
}

/**
 * Subtle magnetic button pull (desktop fine-pointer only, max ±5px).
 */
export function useMagnetic<T extends HTMLElement>(strength = 5) {
  const ref = useRef<T | null>(null);

  const onMouseMove = useCallback(
    (event: React.MouseEvent<T>) => {
      if (prefersReducedMotion() || !isFinePointer()) return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      el.style.transform = `translate3d(${(nx * strength).toFixed(1)}px, ${(ny * strength).toFixed(1)}px, 0)`;
    },
    [strength]
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (el) el.style.transform = '';
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}

/**
 * Pointer-tracked CSS variable spotlight (--mx, --my) for dark asphalt cards.
 */
export function useSpotlight() {
  const onMouseMove = useCallback((event: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion() || !isFinePointer()) return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(0)}px`);
  }, []);

  const onMouseLeave = useCallback((event: React.MouseEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--mx', '-999px');
    event.currentTarget.style.setProperty('--my', '-999px');
  }, []);

  return { onMouseMove, onMouseLeave };
}

/**
 * Parabolic Fly-to-Bag bottle arc (420ms GPU WAAPI) from clicked element to Navbar/Dock bag target.
 * Fires a 'kx-bag-impact' CustomEvent when the bottle lands.
 */
export function launchFlyToCart(sourceEl: HTMLElement | null, imageUrl: string | undefined) {
  if (typeof window === 'undefined' || !sourceEl || !imageUrl || prefersReducedMotion()) {
    return;
  }

  const target =
    (document.querySelector('[data-kx-bag-target="dock"]') as HTMLElement | null) ??
    (document.querySelector('[data-kx-bag-target="navbar"]') as HTMLElement | null);

  if (!target) return;

  const srcRect = sourceEl.getBoundingClientRect();
  const dstRect = target.getBoundingClientRect();

  const startX = srcRect.left + srcRect.width / 2;
  const startY = srcRect.top + srcRect.height / 2;
  const endX = dstRect.left + dstRect.width / 2;
  const endY = dstRect.top + dstRect.height / 2;

  const midX = (startX + endX) / 2;
  const arcPeakY = Math.min(startY, endY) - Math.min(140, Math.max(55, Math.abs(endX - startX) * 0.25));

  const flyer = document.createElement('div');
  flyer.setAttribute('aria-hidden', 'true');
  flyer.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'width:60px',
    'height:60px',
    'margin-left:-30px',
    'margin-top:-30px',
    'border-radius:14px',
    'background:#FFFFFF',
    'border:2px solid #C8FF00',
    'box-shadow:0 16px 32px rgba(11,13,16,0.45), 0 0 0 4px rgba(200,255,0,0.2)',
    'padding:5px',
    'pointer-events:none',
    'z-index:9999',
    'will-change:transform,opacity',
  ].join(';');

  const img = document.createElement('img');
  img.src = imageUrl;
  img.alt = '';
  img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;';
  flyer.appendChild(img);
  document.body.appendChild(flyer);

  // Sample 12 points along quadratic Bezier for true parabolic flight
  const keyframes: Keyframe[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * startX + 2 * inv * t * midX + t * t * endX;
    const y = inv * inv * startY + 2 * inv * t * arcPeakY + t * t * endY;
    const scale = 1 - 0.68 * t * t;
    const rot = (endX >= startX ? 1 : -1) * 16 * Math.sin(t * Math.PI);
    const opacity = t > 0.82 ? Math.max(0, 1 - (t - 0.82) / 0.18) : 1;
    keyframes.push({
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
      opacity,
    });
  }

  const anim = flyer.animate(keyframes, {
    duration: 430,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    fill: 'forwards',
  });

  anim.onfinish = () => {
    flyer.remove();
    window.dispatchEvent(new CustomEvent('kx-bag-impact'));
  };
}
