import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ArchiveStamp, HandwrittenNote } from './ArchiveStamp';

export type GhostMood = 'idle' | 'password-hidden' | 'password-visible' | 'error' | 'success';

interface DetectiveIllustrationProps {
  mode: 'login' | 'signup';
  isPasswordFocused: boolean;
  isPasswordVisible: boolean;
  hasError?: boolean;
  hasSuccess?: boolean;
  compact?: boolean;
}

function WatchfulEye({
  lookRight,
  isBlinking,
  isSquinting,
}: {
  lookRight: boolean;
  isBlinking: boolean;
  isSquinting: boolean;
}) {
  return (
    <svg viewBox="0 0 80 48" className="h-11 w-18 overflow-visible" aria-hidden="true">
      {/* Peeping shadow tear */}
      <path
        d="M6 24 C20 5, 60 5, 74 24 C60 43, 20 43, 6 24 Z"
        fill="#110E1C"
        stroke="#A3E635"
        strokeOpacity="0.65"
        strokeWidth="1.5"
      />
      <motion.g
        animate={{
          scaleY: isBlinking ? 0.08 : isSquinting ? 0.58 : 1,
        }}
        transition={{ duration: 0.14 }}
        style={{ transformOrigin: '40px 24px' }}
      >
        <path d="M12 24 C24 10, 56 10, 68 24 C56 38, 24 38, 12 24 Z" fill="#F3E7C9" />
        <motion.g
          animate={{ x: lookRight ? 7 : -2, y: isSquinting ? 2 : 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
        >
          <circle cx="40" cy="24" r="9" fill="#3B1D5A" />
          <circle cx="40" cy="24" r="4.5" fill="#07050C" />
          <circle cx="43" cy="21" r="2" fill="#A3E635" />
        </motion.g>
      </motion.g>
    </svg>
  );
}

function LittleGhost({
  mood,
  shouldReduceMotion,
}: {
  mood: GhostMood;
  shouldReduceMotion: boolean | null;
}) {
  const bubbleText =
    mood === 'password-hidden'
      ? 'Not peeking!'
      : mood === 'password-visible'
      ? 'Whoa, bold!'
      : mood === 'error'
      ? 'Hmm... sus.'
      : mood === 'success'
      ? 'Welcome in!'
      : 'Boo? (I help)';

  const coveringEyes = mood === 'password-hidden';
  const shocked = mood === 'error' || mood === 'password-visible';

  return (
    <motion.div
      animate={
        shouldReduceMotion
          ? undefined
          : {
              y: [0, -8, 0, -4, 0],
              rotate: [-1.5, 2, -1, 1.5, -1.5],
            }
      }
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      className="relative inline-flex flex-col items-center select-none"
    >
      {/* Speech Bubble */}
      <motion.div
        key={bubbleText}
        initial={{ opacity: 0, y: 4, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.25 }}
        className="font-handwritten mb-1 rounded-md border border-[#A3E635]/45 bg-[#120F22]/95 px-2.5 py-0.5 text-sm text-[#BEF264] shadow-md whitespace-nowrap"
      >
        {bubbleText}
      </motion.div>

      <svg viewBox="0 0 96 108" className="h-24 w-22 drop-shadow-[0_10px_18px_rgba(163,230,53,0.18)]" aria-hidden="true">
        {/* Glow halo */}
        <circle cx="48" cy="52" r="38" fill="rgba(163,230,53,0.08)" />
        {/* Tiny detective fedora when happy or idle */}
        <g transform="translate(22, 6) rotate(-7 26 12)">
          <ellipse cx="26" cy="16" rx="22" ry="4.5" fill="#2A2038" stroke="#C9A66B" strokeWidth="1.2" />
          <path d="M14 15 L17 4 Q26 2 35 4 L38 15 Z" fill="#3B2B50" stroke="#C9A66B" strokeWidth="1.2" />
          <rect x="16" y="12" width="20" height="2.4" fill="#A3E635" opacity="0.8" />
        </g>

        {/* Ghost Body */}
        <path
          d="M22 46 C22 25, 74 25, 74 46 L74 88 L64 81 L55 89 L48 81 L40 89 L31 81 L22 88 Z"
          fill="#EDE5D2"
          stroke="#1B1528"
          strokeWidth="2.5"
        />

        {/* Eyes or hands covering eyes */}
        {coveringEyes ? (
          <>
            {/* Two little ghost hands over eyes */}
            <ellipse cx="38" cy="48" rx="8" ry="6" fill="#DDD2BA" stroke="#1B1528" strokeWidth="2" />
            <ellipse cx="58" cy="48" rx="8" ry="6" fill="#DDD2BA" stroke="#1B1528" strokeWidth="2" />
            <path d="M44 62 Q48 65 52 62" stroke="#1B1528" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="39" cy="49" r={shocked ? 5.2 : 4.2} fill="#140E21" />
            <circle cx="57" cy="49" r={shocked ? 5.2 : 4.2} fill="#140E21" />
            <circle cx="40.5" cy="47.5" r="1.4" fill="#A3E635" />
            <circle cx="58.5" cy="47.5" r="1.4" fill="#A3E635" />
            {shocked ? (
              <ellipse cx="48" cy="62" rx="4" ry="5" fill="#140E21" />
            ) : (
              <path d="M43 60 Q48 65 53 60" stroke="#140E21" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            )}
          </>
        )}

        {/* Blush */}
        <circle cx="31" cy="56" r="3" fill="#E05252" opacity="0.3" />
        <circle cx="65" cy="56" r="3" fill="#E05252" opacity="0.3" />
      </svg>
    </motion.div>
  );
}

export function DetectiveIllustration({
  mode,
  isPasswordFocused,
  isPasswordVisible,
  hasError = false,
  hasSuccess = false,
  compact = false,
}: DetectiveIllustrationProps) {
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [isBlinking, setIsBlinking] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const magX = useSpring(rawX, { stiffness: 140, damping: 20 });
  const magY = useSpring(rawY, { stiffness: 140, damping: 20 });

  useEffect(() => {
    if (shouldReduceMotion) return;
    const id = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 160);
    }, 4400);
    return () => window.clearInterval(id);
  }, [shouldReduceMotion]);

  const mood: GhostMood = hasSuccess
    ? 'success'
    : hasError
    ? 'error'
    : isPasswordFocused
    ? isPasswordVisible
      ? 'password-visible'
      : 'password-hidden'
    : 'idle';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 34;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 26;
    rawX.set(nx);
    rawY.set(ny);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-[#A3E635]/20 bg-[#120D22]/85 px-4 py-3">
        <div className="flex items-center gap-3">
          <LittleGhost mood={mood} shouldReduceMotion={shouldReduceMotion} />
          <div>
            <ArchiveStamp
              label={mode === 'login' ? 'CASE #0091' : 'NEW RECRUIT'}
              tone="lime"
              tilt={-2}
            />
            <p className="font-handwritten mt-1 text-base text-[#E7DFCA]">
              {mode === 'login'
                ? 'The basement ghost remembers you.'
                : 'Sign up. Bring snacks.'}
            </p>
          </div>
        </div>
        <WatchfulEye
          lookRight={isPasswordFocused}
          isBlinking={isBlinking}
          isSquinting={isPasswordFocused && !isPasswordVisible}
        />
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#C9A66B]/20 bg-gradient-to-br from-[#160F29] via-[#0B1022] to-[#07080F] p-7 lg:p-9 shadow-2xl"
    >
      {/* Atmospheric basement glow & red yarn */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 18%, rgba(163,230,53,0.11), transparent 46%), radial-gradient(circle at 80% 78%, rgba(168,85,247,0.14), transparent 52%), radial-gradient(circle at 65% 15%, rgba(224,82,82,0.08), transparent 42%)',
        }}
      />

      {/* Red string clue lines SVG across background */}
      <svg
        aria-hidden="true"
        viewBox="0 0 500 480"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        preserveAspectRatio="none"
      >
        <path
          d="M42 54 Q180 120 356 68 T458 230 Q300 290 124 345"
          fill="none"
          stroke="#E05252"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <circle cx="42" cy="54" r="4" fill="#E05252" />
        <circle cx="356" cy="68" r="4" fill="#E05252" />
        <circle cx="458" cy="230" r="4" fill="#E05252" />
        <circle cx="124" cy="345" r="4" fill="#E05252" />
        <text x="275" y="135" fill="#A3E635" fontSize="22" fontFamily="cursive" opacity="0.4">
          ???
        </text>
        <text x="64" y="255" fill="#E5B66A" fontSize="18" fontFamily="cursive" opacity="0.35">
          why?!
        </text>
      </svg>

      {/* Top Floating Tags & Blinking Eye */}
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="font-typewriter -rotate-2 rounded border border-[#E5B66A]/35 bg-[#1B1626]/90 px-2.5 py-1 text-[10px] tracking-widest text-[#F2D399]">
            CASE #0091
          </span>
          <span className="font-typewriter rotate-1 rounded border border-[#A3E635]/35 bg-[#111B18]/90 px-2.5 py-1 text-[10px] tracking-widest text-[#BEF264]">
            STATUS: STILL WEIRD
          </span>
          <span className="font-typewriter hidden sm:inline-block -rotate-1 rounded border border-purple-400/35 bg-[#1A112C]/90 px-2.5 py-1 text-[10px] tracking-widest text-purple-200">
            SUBJECT: UNKNOWN
          </span>
          <span className="font-typewriter hidden xl:inline-block rotate-2 rounded border border-[#E05252]/35 bg-[#231117]/90 px-2.5 py-1 text-[10px] tracking-widest text-[#FCA5A5]">
            EVIDENCE: QUESTIONABLE
          </span>
        </div>

        <div className="flex flex-col items-end">
          <WatchfulEye
            lookRight={isPasswordFocused}
            isBlinking={isBlinking}
            isSquinting={isPasswordFocused && !isPasswordVisible}
          />
          <span className="font-handwritten text-xs text-[#A3E635]/75">
            {isPasswordFocused ? 'ignoring password...' : 'watching quietly'}
          </span>
        </div>
      </div>

      {/* Center Interactive Detective Desk Scene */}
      <div className="relative z-10 my-6 flex flex-col items-center">
        <div className="relative w-full max-w-md">
          {/* Floating Ghost Character */}
          <div className="absolute -right-2 -top-6 z-20 sm:right-2">
            <LittleGhost mood={mood} shouldReduceMotion={shouldReduceMotion} />
          </div>

          {/* Desk Illustration SVG */}
          <svg
            viewBox="0 0 420 230"
            className="w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
            aria-label="Illustrated detective desk with evidence files, magnifying glass, coffee mug, and spooky clues"
          >
            {/* Desk Lamp Beam */}
            <polygon points="75,45 18,195 168,195" fill="rgba(229,182,106,0.08)" />
            {/* Desk Lamp */}
            <path d="M40 190 L88 190 L80 180 L48 180 Z" fill="#2A2438" stroke="#C9A66B" strokeWidth="1.5" />
            <path d="M62 180 L52 95 L78 52" fill="none" stroke="#C9A66B" strokeWidth="3" strokeLinecap="round" />
            <path d="M58 46 L94 58 L82 74 L52 62 Z" fill="#1C3D34" stroke="#A3E635" strokeWidth="1.5" />

            {/* Desk Surface */}
            <rect x="14" y="186" width="392" height="22" rx="4" fill="#1D1628" stroke="#C9A66B" strokeOpacity="0.35" strokeWidth="1.5" />

            {/* Crooked Stack of Parchment Evidence Files */}
            <g transform="translate(86, 118) rotate(-4)">
              <rect x="0" y="10" width="150" height="62" rx="3" fill="#D4C29E" stroke="#2D2318" strokeWidth="2" />
              <rect x="10" y="0" width="44" height="12" rx="2" fill="#D4C29E" stroke="#2D2318" strokeWidth="1.5" />
              <text x="15" y="9" fill="#2D2318" fontSize="6.5" fontFamily="monospace" fontWeight="bold">
                FILE #0091
              </text>
            </g>
            <g transform="translate(106, 126) rotate(2.5)">
              <rect x="0" y="0" width="160" height="64" rx="3" fill="#EAE0C8" stroke="#2D2318" strokeWidth="2" />
              <line x1="16" y1="20" x2="112" y2="20" stroke="#473B2E" strokeWidth="2" />
              <line x1="16" y1="30" x2="140" y2="30" stroke="#473B2E" strokeWidth="1.5" opacity="0.65" />
              <line x1="16" y1="40" x2="96" y2="40" stroke="#473B2E" strokeWidth="1.5" opacity="0.65" />
              <rect x="108" y="38" width="42" height="16" rx="1.5" fill="none" stroke="#C53030" strokeWidth="1.5" transform="rotate(-7 129 46)" />
              <text x="112" y="49" fill="#C53030" fontSize="6.5" fontFamily="monospace" fontWeight="bold" transform="rotate(-7 129 46)">
                WEIRD!
              </text>
            </g>

            {/* Torn Suspicious Photo */}
            <g transform="translate(245, 96) rotate(8)">
              <rect x="0" y="0" width="68" height="78" rx="2" fill="#F2EAD7" stroke="#221A14" strokeWidth="1.8" />
              <rect x="7" y="7" width="54" height="46" fill="#171226" />
              {/* UFO / Mysterious smudge silhouette in photo */}
              <ellipse cx="34" cy="24" rx="16" ry="5" fill="#A3E635" opacity="0.7" />
              <circle cx="34" cy="21" r="6" fill="#D9F99D" opacity="0.8" />
              <polygon points="24,28 44,28 50,50 18,50" fill="rgba(163,230,53,0.18)" />
              <text x="11" y="68" fill="#2D2318" fontSize="7" fontFamily="cursive">
                blurry proof?
              </text>
            </g>

            {/* Steaming Coffee Mug */}
            <g transform="translate(328, 146)">
              <path d="M5 -10 Q9 -18 5 -24" stroke="#A3E635" strokeOpacity="0.45" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M15 -8 Q19 -16 15 -22" stroke="#EDE5D2" strokeOpacity="0.35" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <rect x="0" y="0" width="28" height="38" rx="3" fill="#2C243D" stroke="#C9A66B" strokeWidth="1.5" />
              <path d="M28 8 C37 8, 37 26, 28 26" fill="none" stroke="#C9A66B" strokeWidth="2.5" />
              <text x="5" y="23" fill="#E5B66A" fontSize="7.5" fontFamily="monospace" fontWeight="bold">
                ???
              </text>
            </g>
          </svg>

          {/* Cursor-following Magnifying Glass Overlay */}
          <motion.div
            style={{ x: magX, y: magY }}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <svg viewBox="0 0 90 90" className="h-24 w-24 drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]">
              <circle cx="38" cy="36" r="22" fill="rgba(163, 230, 53, 0.14)" stroke="#DFBE7D" strokeWidth="4" />
              <circle cx="38" cy="36" r="18" fill="none" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="1" />
              <path d="M26 28 Q34 22 44 26" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
              <line x1="54" y1="52" x2="78" y2="76" stroke="#8C5E3C" strokeWidth="7" strokeLinecap="round" />
              <line x1="54" y1="52" x2="60" y2="58" stroke="#C9A66B" strokeWidth="7" strokeLinecap="round" />
            </svg>
          </motion.div>

          {/* Handwritten Sticky Note */}
          <HandwrittenNote tilt={-4} className="hidden sm:block absolute -bottom-2 left-2 max-w-[195px]">
            {mode === 'login'
              ? 'Note: Evidence may be unreliable. Our coffee definitely is.'
              : 'Reminder: Give recruits a badge before they wander off.'}
          </HandwrittenNote>
        </div>
      </div>

      {/* Bottom Headlines & Stamps */}
      <div className="relative z-10 mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-5">
        <div className="max-w-md">
          <h2 className="font-display-weird text-3xl font-bold tracking-tight text-[#F6EFE0] sm:text-4xl">
            {mode === 'login' ? "OH, YOU'RE BACK." : 'WELCOME TO THE BASEMENT.'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#B4BCD0]">
            {mode === 'login'
              ? "The mysteries didn't solve themselves. Unfortunately."
              : 'Filing cabinets are haunted, red strings are tangled, and we need another pair of eyes.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <ArchiveStamp label="TOP SECRET" tone="red" tilt={-5} />
          <ArchiveStamp label="DO NOT OPEN" tone="amber" tilt={4} />
        </div>
      </div>
    </div>
  );
}
