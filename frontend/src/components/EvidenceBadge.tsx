import { CheckCircle2, HelpCircle, Scale, ShieldAlert } from 'lucide-react';
import { EVIDENCE_DEFINITIONS } from '../data';
import type { EvidenceStatus } from '../types/archive';

interface EvidenceBadgeProps {
  status: EvidenceStatus;
  showDescription?: boolean;
  showPlainLabel?: boolean;
  size?: 'sm' | 'md';
}

const ICONS: Record<EvidenceStatus, typeof CheckCircle2> = {
  VERIFIED: CheckCircle2,
  UNRESOLVED: HelpCircle,
  DEBATED: Scale,
  UNSUPPORTED: ShieldAlert,
};

const STAMP_COLORS: Record<EvidenceStatus, string> = {
  VERIFIED: 'border-[#A3E635]/55 bg-[#121D14] text-[#BEF264]',
  UNRESOLVED: 'border-[#E68A3C]/55 bg-[#1F150E] text-[#FDBA74]',
  DEBATED: 'border-[#EFE4CE]/45 bg-[#1B1726] text-[#EFE4CE]',
  UNSUPPORTED: 'border-[#D9534F]/55 bg-[#231015] text-[#FCA5A5]',
};

export function EvidenceBadge({
  status,
  showDescription = false,
  showPlainLabel = false,
  size = 'sm',
}: EvidenceBadgeProps) {
  const meta = EVIDENCE_DEFINITIONS[status];
  const Icon = ICONS[status];

  return (
    <div className="inline-flex flex-col gap-1.5">
      <span
        title={meta.description}
        className={`font-typewriter inline-flex items-center gap-1.5 rounded-sm border border-dashed font-bold tracking-wider uppercase ${
          STAMP_COLORS[status]
        } ${size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'}`}
      >
        <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />
        <span>{meta.label}</span>
        {showPlainLabel && (
          <span className="font-handwritten text-xs font-normal normal-case tracking-normal opacity-95">
            · {meta.plainLabel}
          </span>
        )}
      </span>
      {showDescription && (
        <p className="text-sm text-[#CBD5E1] leading-relaxed">{meta.description}</p>
      )}
    </div>
  );
}
