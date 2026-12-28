import type { ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Immediate pass-through wrapper (zero scroll-gated loading delay). */
export function Reveal({ children, className = '' }: RevealProps) {
  return <div className={className}>{children}</div>;
}
