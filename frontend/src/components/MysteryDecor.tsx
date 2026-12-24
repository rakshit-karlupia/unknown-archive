import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

export function PeekingEye({
  label = 'someone is reading',
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 150);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion]);

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 64 38" className="h-7 w-11 overflow-visible">
        <path
          d="M4 19 C16 4, 48 4, 60 19 C48 34, 16 34, 4 19 Z"
          fill="#110E1C"
          stroke="#A3E635"
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />
        <motion.g
          animate={{ scaleY: blinking ? 0.08 : 1 }}
          transition={{ duration: 0.12 }}
          style={{ transformOrigin: '32px 19px' }}
        >
          <path d="M9 19 C19 8, 45 8, 55 19 C45 30, 19 30, 9 19 Z" fill="#EFE4CE" />
          <circle cx="34" cy="19" r="7" fill="#3B1D5A" />
          <circle cx="34" cy="19" r="3.4" fill="#07050C" />
          <circle cx="36" cy="17" r="1.5" fill="#A3E635" />
        </motion.g>
      </svg>
      {label && (
        <span className="font-handwritten text-sm text-[#A3E635]/80">{label}</span>
      )}
    </div>
  );
}

export function TinyGhost({
  caption,
  className = '',
}: {
  caption?: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={`inline-flex items-center gap-2 select-none ${
        shouldReduceMotion ? '' : 'animate-ghost-bob'
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 72" className="h-11 w-10 drop-shadow-[0_6px_12px_rgba(163,230,53,0.16)]">
        <g transform="translate(12, 3) rotate(-6 20 8)">
          <ellipse cx="20" cy="11" rx="15" ry="3.5" fill="#231B35" stroke="#EFE4CE" strokeWidth="1" />
          <path d="M12 10 L14 3 Q20 1 26 3 L28 10 Z" fill="#33264D" stroke="#EFE4CE" strokeWidth="1" />
        </g>
        <path
          d="M15 30 C15 16, 49 16, 49 30 L49 58 L42 53 L36 59 L32 53 L26 59 L20 53 L15 58 Z"
          fill="#EFE4CE"
          stroke="#151020"
          strokeWidth="2"
        />
        <circle cx="26" cy="32" r="3" fill="#151020" />
        <circle cx="38" cy="32" r="3" fill="#151020" />
        <circle cx="27" cy="31" r="1" fill="#A3E635" />
        <circle cx="39" cy="31" r="1" fill="#A3E635" />
        <path d="M28 40 Q32 43 36 40" stroke="#151020" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
      {caption && (
        <span className="font-handwritten rounded border border-[#A3E635]/30 bg-[#11101A]/90 px-2 py-0.5 text-sm text-[#BEF264]">
          {caption}
        </span>
      )}
    </div>
  );
}

export function PushPin({
  color = '#D9534F',
  className = '',
}: {
  color?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className={`inline-block h-3 w-3 rounded-full border-2 border-[#0B0B13] shadow-[0_2px_6px_rgba(0,0,0,0.8)] ${className}`}
    />
  );
}

export function SuspiciousDoodles({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 90"
      className={`pointer-events-none select-none opacity-40 ${className}`}
      fill="none"
    >
      <path
        d="M14 55 Q65 18 128 45 T205 26"
        stroke="#D9534F"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />
      <circle cx="14" cy="55" r="3.5" fill="#D9534F" />
      <circle cx="205" cy="26" r="3.5" fill="#D9534F" />
      <text x="68" y="25" fill="#A3E635" fontSize="18" fontFamily="cursive">
        ?
      </text>
      <text x="148" y="66" fill="#E68A3C" fontSize="15" fontFamily="cursive">
        hmm...
      </text>
    </svg>
  );
}
