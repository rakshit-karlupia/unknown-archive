import { useReducedMotion } from 'framer-motion';

export function ArchiveBackground() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Faint archival grid */}
      <div className="archive-grid-bg absolute inset-0 opacity-60" />

      {/* Deep candlelit brass & crimson vignette */}
      <div
        className={`absolute inset-0 ${shouldReduceMotion ? '' : 'animate-slow-breathe'}`}
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% 0%, rgba(201, 166, 107, 0.065), transparent 72%), radial-gradient(ellipse 55% 45% at 85% 25%, rgba(166, 68, 68, 0.045), transparent 70%), radial-gradient(ellipse 60% 50% at 15% 70%, rgba(123, 147, 184, 0.035), transparent 70%)',
        }}
      />

      {/* Edge darkness */}
      <div className="archive-vignette absolute inset-0" />

      {/* Abstract classified coordinate & reticle SVG motif */}
      <svg
        className={`absolute right-[-6%] top-6 h-[540px] w-[540px] opacity-[0.06] ${
          shouldReduceMotion ? '' : 'animate-subtle-drift'
        }`}
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="180" stroke="#C9A66B" strokeWidth="0.7" strokeDasharray="3 7" />
        <circle cx="200" cy="200" r="130" stroke="#7B93B8" strokeWidth="0.6" />
        <circle cx="200" cy="200" r="72" stroke="#C9A66B" strokeWidth="0.5" strokeDasharray="2 5" />
        <line x1="200" y1="8" x2="200" y2="392" stroke="#8E96A8" strokeWidth="0.45" />
        <line x1="8" y1="200" x2="392" y2="200" stroke="#8E96A8" strokeWidth="0.45" />
        <text x="208" y="28" fill="#C9A66B" fontSize="8" fontFamily="monospace">
          LAT 00°00&apos;00&quot;N
        </text>
        <text x="208" y="385" fill="#8E96A8" fontSize="8" fontFamily="monospace">
          ARC-REF // SEALED RECORD
        </text>
      </svg>
    </div>
  );
}
