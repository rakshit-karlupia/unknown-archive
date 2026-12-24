import { ArrowRight, BookOpen, Compass, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MYSTERIES, RESEARCH_SOURCES, getCategoryBySlug } from '../data';
import { EvidenceBadge } from './EvidenceBadge';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const SUGGESTED_QUERIES = [
  'Area 51',
  'Somerton Man',
  'MKUltra',
  'Voynich Manuscript',
  'Antarctica',
  'John Titor',
];

function HighlightText({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={idx}
            className="rounded bg-[#A3E635]/25 px-0.5 text-[#D9F99D]"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open]);

  const { matchedMysteries, matchedSources } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        matchedMysteries: MYSTERIES.slice(0, 5),
        matchedSources: RESEARCH_SOURCES.slice(0, 3),
      };
    }
    return {
      matchedMysteries: MYSTERIES.filter((m) => {
        const cat = getCategoryBySlug(m.category);
        const hay = [
          m.title,
          m.subtitle,
          m.summary,
          m.locationName,
          m.region,
          cat?.name ?? '',
          ...m.scientificInvestigation.methods,
          m.overview.what,
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      }).slice(0, 6),
      matchedSources: RESEARCH_SOURCES.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.authorOrOrg.toLowerCase().includes(q) ||
          s.summary.toLowerCase().includes(q) ||
          s.institutionTag.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (matchedMysteries.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % matchedMysteries.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + matchedMysteries.length) % matchedMysteries.length);
      } else if (e.key === 'Enter') {
        const target = matchedMysteries[activeIndex];
        if (target) {
          e.preventDefault();
          onClose();
          navigate(`/investigation/${target.slug}`);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, matchedMysteries, activeIndex, navigate]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#040407]/88 px-4 pt-16 sm:pt-20 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global archive search"
      onClick={onClose}
    >
      <div
        className="ua-scrapbook-card w-full max-w-2xl overflow-hidden rounded-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-dashed border-[#EFE4CE]/15 px-4 py-3.5">
          <Search className="h-5 w-5 text-[#A3E635]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rummage through dossiers, locations, methods, or papers..."
            className="w-full bg-transparent text-sm text-[#F3EDE0] placeholder-[#686E82] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="rounded px-2 py-1 text-xs text-[#9DA3B4] hover:bg-white/10 hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1.5 text-[#9DA3B4] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick suggestions bar */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#EFE4CE]/10 bg-[#07070B] px-4 py-2.5">
          <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#E68A3C] mr-1">
            Leads:
          </span>
          {SUGGESTED_QUERIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuery(item)}
              className="rounded border border-[#EFE4CE]/15 bg-[#11101A] px-2 py-0.5 text-[11px] text-[#CBD5E1] hover:border-[#A3E635]/50 hover:text-white"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-6">
          <div>
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="font-typewriter text-[10px] font-bold uppercase tracking-[0.14em] text-[#9DA3B4]">
                Case Files ({matchedMysteries.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/explore${query ? `?q=${encodeURIComponent(query)}` : ''}`);
                }}
                className="text-xs text-[#A3E635] hover:underline"
              >
                Open in Explore
              </button>
            </div>
            {matchedMysteries.length === 0 ? (
              <div className="rounded border border-[#EFE4CE]/10 bg-[#07070B] px-4 py-5 text-center">
                <p className="text-sm text-[#9DA3B4]">
                  No matching investigations found for &ldquo;{query}&rdquo;.
                </p>
                <p className="mt-1 text-xs text-[#686E82]">
                  Try searching by region (e.g., Antarctica, USA, Russia) or method (e.g., DNA,
                  Radar).
                </p>
              </div>
            ) : (
              <ul className="space-y-1">
                {matchedMysteries.map((m, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <li key={m.slug}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          onClose();
                          navigate(`/investigation/${m.slug}`);
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded px-3 py-2.5 text-left transition-colors ${
                          isActive ? 'bg-[#1D182E]' : 'hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Compass className="h-4 w-4 shrink-0 text-[#A3E635]" />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium text-[#F3EDE0]">
                              <HighlightText text={m.title} query={query} />
                            </div>
                            <div className="truncate text-xs text-[#9DA3B4]">
                              <HighlightText text={`${m.locationName} · ${m.region}`} query={query} />
                            </div>
                          </div>
                        </div>
                        <EvidenceBadge status={m.evidenceStatus} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between px-2">
              <span className="font-typewriter text-[10px] font-bold uppercase tracking-[0.14em] text-[#9DA3B4]">
                Research Library Records ({matchedSources.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/library${query ? `?q=${encodeURIComponent(query)}` : ''}`);
                }}
                className="text-xs text-[#E68A3C] hover:underline"
              >
                Browse Library
              </button>
            </div>
            {matchedSources.length === 0 ? (
              <p className="px-2 py-3 text-sm text-[#686E82]">No matching archival sources found.</p>
            ) : (
              <ul className="space-y-1">
                {matchedSources.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded px-3 py-2.5 transition-colors hover:bg-white/[0.04]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <BookOpen className="h-4 w-4 shrink-0 text-[#E68A3C]" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-[#F3EDE0]">
                            <HighlightText text={s.title} query={query} />
                          </div>
                          <div className="truncate text-xs text-[#9DA3B4]">
                            <HighlightText
                              text={`${s.authorOrOrg} • ${s.recordTier}`}
                              query={query}
                            />
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9DA3B4]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="font-typewriter flex items-center justify-between border-t border-dashed border-[#EFE4CE]/12 bg-[#07070B] px-4 py-2 text-[10px] text-[#686E82]">
          <span>↑↓ Navigate · Enter Open File · Esc Close</span>
          <span>BASEMENT INDEX</span>
        </div>
      </div>
    </div>
  );
}
