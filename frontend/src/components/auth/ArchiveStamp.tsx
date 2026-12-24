import { motion, useReducedMotion } from 'framer-motion';

interface ArchiveStampProps {
  label: string;
  tone?: 'red' | 'lime' | 'amber' | 'purple';
  tilt?: number;
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<ArchiveStampProps['tone']>, string> = {
  red: 'border-[#E05252]/75 text-[#F87171] bg-[#E05252]/[0.06] shadow-[0_0_16px_rgba(224,82,82,0.12)]',
  lime: 'border-[#A3E635]/70 text-[#BEF264] bg-[#A3E635]/[0.06] shadow-[0_0_16px_rgba(163,230,53,0.12)]',
  amber: 'border-[#E5B66A]/75 text-[#F2D399] bg-[#E5B66A]/[0.06]',
  purple: 'border-[#A855F7]/70 text-[#D8B4FE] bg-[#A855F7]/[0.08]',
};

export function ArchiveStamp({
  label,
  tone = 'red',
  tilt = -4,
  className = '',
}: ArchiveStampProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.span
      initial={{ rotate: tilt }}
      whileHover={shouldReduceMotion ? undefined : { rotate: tilt + 4, scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className={`font-typewriter inline-block select-none rounded-sm border-2 border-dashed px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] cursor-default ${TONE_CLASSES[tone]} ${className}`}
    >
      {label}
    </motion.span>
  );
}

interface HandwrittenNoteProps {
  children: React.ReactNode;
  tilt?: number;
  className?: string;
}

export function HandwrittenNote({
  children,
  tilt = -2,
  className = '',
}: HandwrittenNoteProps) {
  return (
    <div
      style={{ transform: `rotate(${tilt}deg)` }}
      className={`relative rounded-sm border border-[#E5C99B]/25 bg-[#2A2218]/90 px-3.5 py-2.5 text-[#F3E3C3] shadow-lg ${className}`}
    >
      {/* Masking tape strip */}
      <span
        aria-hidden="true"
        className="absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 rotate-1 bg-[#E5D3AE]/35 backdrop-blur-xs"
      />
      <p className="font-handwritten text-base leading-snug tracking-wide">{children}</p>
    </div>
  );
}
