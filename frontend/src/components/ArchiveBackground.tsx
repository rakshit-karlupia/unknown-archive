import { useReducedMotion } from 'framer-motion';
import { TinyGhost } from './MysteryDecor';

export function ArchiveBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Aged graph grid */}
      <div className="archive-grid-bg absolute inset-0 opacity-65" />

      {/* Deep purple, midnight blue & eerie lime atmospheric glow */}
      <div
        className={`absolute inset-0 ${shouldReduceMotion ? '' : 'animate-slow-breathe'}`}
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% 0%, rgba(88, 28, 135, 0.22), transparent 72%), radial-gradient(ellipse 55% 45% at 88% 22%, rgba(163, 230, 53, 0.085), transparent 68%), radial-gradient(ellipse 60% 50% at 15% 75%, rgba(28, 48, 98, 0.22), transparent 70%)',
        }}
      />

      {/* Edge vignette */}
      <div className="archive-vignette absolute inset-0" />

      {/* Floating detective ghost & red clue string reticle */}
      <div className="hidden lg:block absolute right-14 top-14 opacity-75">
        <TinyGhost caption="still unsolved..." />
      </div>

      <svg
        className={`absolute right-[-5%] top-6 h-[540px] w-[540px] opacity-[0.09] ${
          shouldReduceMotion ? '' : 'animate-subtle-drift'
        }`}
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="180" stroke="#EFE4CE" strokeWidth="0.8" strokeDasharray="3 7" />
        <circle cx="200" cy="200" r="130" stroke="#A3E635" strokeWidth="0.7" />
        <circle cx="200" cy="200" r="72" stroke="#D9534F" strokeWidth="0.6" strokeDasharray="3 5" />
        <line x1="200" y1="8" x2="200" y2="392" stroke="#9DA3B4" strokeWidth="0.45" />
        <line x1="8" y1="200" x2="392" y2="200" stroke="#9DA3B4" strokeWidth="0.45" />
        <text x="208" y="28" fill="#A3E635" fontSize="8" fontFamily="monospace">
          CASE-INDEX // BASEMENT B2
        </text>
        <text x="208" y="385" fill="#EFE4CE" fontSize="8" fontFamily="monospace">
          STATUS: EXTREMELY SUSPICIOUS
        </text>
      </svg>
    </div>
  );
}
