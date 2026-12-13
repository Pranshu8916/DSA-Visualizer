import React, { useEffect, useRef, useState } from 'react';
import { Code2, ExternalLink, Globe } from 'lucide-react';
import authorPhoto from '../assets/pranshu-bodara.webp';

const MAX_TILT_DEG = 6;
const PORTFOLIO_URL = 'https://pranshu-portfolio-rho.vercel.app/';

interface TiltState {
  rx: number;
  ry: number;
  active: boolean;
}

export const AuthorCard: React.FC = () => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<TiltState>({ rx: 0, ry: 0, active: false });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [supportsHoverPointer, setSupportsHoverPointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');

    const syncCapabilities = () => {
      setPrefersReducedMotion(motionMq.matches);
      setSupportsHoverPointer(pointerMq.matches);
    };

    syncCapabilities();
    motionMq.addEventListener('change', syncCapabilities);
    pointerMq.addEventListener('change', syncCapabilities);

    return () => {
      motionMq.removeEventListener('change', syncCapabilities);
      pointerMq.removeEventListener('change', syncCapabilities);
    };
  }, []);

  const canTilt = supportsHoverPointer && !prefersReducedMotion;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType !== 'mouse' || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;

    const clampTilt = (val: number) => Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, val));
    const ry = Number(clampTilt(normX * 2 * MAX_TILT_DEG).toFixed(2));
    const rx = Number(clampTilt(-normY * 2 * MAX_TILT_DEG).toFixed(2));

    setTilt({ rx, ry, active: true });
  };

  const handlePointerLeave = () => {
    if (!tilt.active && tilt.rx === 0 && tilt.ry === 0) return;
    setTilt({ rx: 0, ry: 0, active: false });
  };

  const cardStyle: React.CSSProperties | undefined = canTilt
    ? {
        transform: tilt.active
          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
          : 'perspective(900px) rotateX(0deg) rotateY(0deg)',
        transition: tilt.active
          ? 'transform 140ms ease-out, box-shadow 200ms ease-out'
          : 'transform 300ms ease-out, box-shadow 250ms ease-out',
        willChange: 'transform',
      }
    : undefined;

  return (
    <section
      aria-label="Built by Pranshu Bodara"
      className="py-12 sm:py-14 bg-[#F8FBFF] border-t border-[#9BC8FF]/30 px-4 sm:px-6"
    >
      <div className="max-w-2xl mx-auto">
        <div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={cardStyle}
          className={`bg-white rounded-3xl border border-[#9BC8FF]/60 p-6 sm:p-7 flex flex-col sm:flex-row items-center text-center sm:text-left gap-5 sm:gap-7 ${
            canTilt && tilt.active
              ? 'shadow-[0_20px_38px_-14px_rgba(59,120,200,0.28)] border-[#3B78C8]/60'
              : 'shadow-sm'
          }`}
        >
          <img
            src={authorPhoto}
            alt="Portrait of Pranshu Bodara, creator of DSA Visualizer"
            width={120}
            height={120}
            loading="lazy"
            decoding="async"
            className="w-[120px] h-[120px] rounded-full object-cover border-[3px] border-[#3B78C8] ring-4 ring-[#D9ECFF] shrink-0 shadow-sm"
          />

          <div className="flex-1 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
              <span className="inline-flex items-center justify-center gap-1.5 self-center sm:self-auto text-xs font-extrabold uppercase tracking-wider text-[#3B78C8] bg-[#D9ECFF] px-3 py-1 rounded-full border border-[#9BC8FF]">
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                Built by
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A2340] tracking-tight">
              Pranshu <span className="text-[#3B78C8]">Bodara</span>
            </h2>

            <p className="text-sm text-[#1A2340]/80 font-medium leading-relaxed">
              Computer Engineering student building DSA tools, full-stack web apps, and AI/ML projects.
            </p>

            <div className="pt-1 flex items-center justify-center sm:justify-start">
              <a
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit Pranshu Bodara's portfolio website (opens in a new tab)"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#9BC8FF] bg-[#F8FBFF] hover:bg-[#D9ECFF]/70 hover:border-[#3B78C8] text-[#1A2340] hover:text-[#3B78C8] text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
              >
                <Globe className="w-4 h-4 text-[#3B78C8]" aria-hidden="true" />
                <span>Portfolio</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
