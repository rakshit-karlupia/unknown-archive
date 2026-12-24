import {
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Shuffle,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { TimelineEvent } from '../types/archive';
import { PushPin } from './MysteryDecor';

interface TimelineExplorerProps {
  events: TimelineEvent[];
  mysteryTitle: string;
  mysterySlug?: string;
}

function isApproximateDate(label: string): boolean {
  return /[–\-~?]|c\.|circa|ma\b|century|bce|bc\b|approx|or\b/i.test(label);
}

export function TimelineExplorer({
  events,
  mysteryTitle,
  mysterySlug,
}: TimelineExplorerProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (events.length === 0) return null;

  const active = events[activeIndex] ?? events[0];
  const uncertain = isApproximateDate(active.yearLabel);

  return (
    <div className="ua-dossier-surface relative rounded-lg p-6">
      <PushPin color="#E68A3C" className="absolute top-3 right-3" />
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dashed border-[#EFE4CE]/15 pb-4 pr-4">
        <div>
          <span className="font-typewriter text-[11px] font-bold uppercase tracking-[0.16em] text-[#E68A3C]">
            Pinned Chronological Records
          </span>
          <h4 className="font-display-weird text-xl font-bold text-[#F3EDE0]">
            Timeline Explorer — {mysteryTitle}
          </h4>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mysterySlug && (
            <Link
              to={`/investigation-room?case=${mysterySlug}&section=timeline`}
              className="inline-flex items-center gap-1.5 rounded border border-[#A3E635]/45 bg-[#A3E635]/15 px-3 py-1.5 text-xs font-bold text-[#BEF264] hover:bg-[#A3E635]/25"
            >
              <Shuffle className="h-3.5 w-3.5" />
              Reconstruct in Room
            </Link>
          )}
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            aria-label="Previous timeline milestone"
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#EFE4CE]/15 bg-[#07070B] text-white transition-colors hover:border-[#A3E635]/50 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-typewriter px-2 text-xs font-medium text-[#9DA3B4]">
            {activeIndex + 1} / {events.length}
          </span>
          <button
            type="button"
            disabled={activeIndex === events.length - 1}
            onClick={() => setActiveIndex((i) => Math.min(events.length - 1, i + 1))}
            aria-label="Next timeline milestone"
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-[#EFE4CE]/15 bg-[#07070B] text-white transition-colors hover:border-[#A3E635]/50 disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal year selector */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2" role="tablist">
        {events.map((ev, idx) => {
          const selected = idx === activeIndex;
          return (
            <button
              key={ev.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveIndex(idx)}
              className={`shrink-0 rounded border px-3.5 py-2 text-left transition-all ${
                selected
                  ? 'border-[#A3E635] bg-[#121D14] text-[#F3EDE0]'
                  : 'border-[#EFE4CE]/12 bg-[#07070B] text-[#9DA3B4] hover:border-[#E68A3C]/50 hover:text-white'
              }`}
            >
              <div className="font-typewriter text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                {ev.yearLabel}
              </div>
              <div className="mt-0.5 max-w-[170px] truncate text-xs font-medium">{ev.title}</div>
            </button>
          );
        })}
      </div>

      {/* Active milestone detail */}
      <div className="mt-5 rounded-lg border border-dashed border-[#EFE4CE]/18 bg-[#07070B] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-typewriter inline-flex items-center gap-1.5 rounded-sm bg-[#A3E635]/15 px-3 py-1 text-xs font-bold text-[#BEF264]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {active.yearLabel}
            </span>
            {uncertain && (
              <span className="font-typewriter inline-flex items-center gap-1 rounded-sm border border-[#E68A3C]/40 bg-[#1F150E] px-2.5 py-0.5 text-[10px] font-bold text-[#FDBA74]">
                <AlertTriangle className="h-3 w-3" />
                Approximate / Date Range
              </span>
            )}
          </div>
          {active.associatedRecord && (
            <span className="font-typewriter inline-flex items-center gap-1.5 text-xs text-[#E68A3C]">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {active.associatedRecord}
            </span>
          )}
        </div>
        <h5 className="mt-3 font-display-weird text-2xl font-bold text-[#F3EDE0]">{active.title}</h5>
        <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{active.description}</p>
        <div className="mt-4 rounded border border-[#EFE4CE]/10 bg-[#11101A] px-3.5 py-2.5 text-xs text-[#B6BDCE]">
          <span className="font-typewriter font-bold text-[#EFE4CE]">Historical Significance: </span>
          {active.significance}
        </div>
      </div>
    </div>
  );
}
