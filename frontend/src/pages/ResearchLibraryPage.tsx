import { BookOpen, Database, ExternalLink, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchApiStatus, fetchSources, type ApiStatus } from '../api/client';
import { AIResearchAssistant } from '../components/AIResearchAssistant';
import { ArchiveStamp } from '../components/auth/ArchiveStamp';
import { PushPin } from '../components/MysteryDecor';
import { MYSTERIES, RESEARCH_SOURCES } from '../data';
import type { RecordTier, ResearchSource, SourceType } from '../types/archive';

const SOURCE_TYPES: SourceType[] = [
  'Scientific Paper',
  'Government Report',
  'Historical Document',
  'Declassified Record',
  'Archaeological Publication',
  'Original Photograph',
  'Satellite Imagery',
  'Research Dataset',
];

const RECORD_TIERS: RecordTier[] = [
  'Primary Record',
  'Peer-Reviewed Study',
  'Institutional Report',
  'Secondary Commentary',
];

export function ResearchLibraryPage() {
  const [searchParams] = useSearchParams();
  const [sources, setSources] = useState<ResearchSource[]>(RESEARCH_SOURCES);
  const [apiStatus, setApiStatus] = useState<ApiStatus | null>(null);

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [sourceType, setSourceType] = useState<'' | SourceType>('');
  const [recordTier, setRecordTier] = useState<'' | RecordTier>('');
  const [mysterySlug, setMysterySlug] = useState('');

  useEffect(() => {
    void fetchSources().then(setSources);
    void fetchApiStatus().then(setApiStatus);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sources.filter((s) => {
      if (q) {
        const hay = `${s.title} ${s.authorOrOrg} ${s.summary} ${s.institutionTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (sourceType && s.sourceType !== sourceType) return false;
      if (recordTier && s.recordTier !== recordTier) return false;
      if (mysterySlug && !s.relatedMysterySlugs.includes(mysterySlug)) return false;
      return true;
    });
  }, [sources, query, sourceType, recordTier, mysterySlug]);

  const reset = () => {
    setQuery('');
    setSourceType('');
    setRecordTier('');
    setMysterySlug('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-typewriter text-xs font-bold uppercase tracking-[0.18em] text-[#E68A3C]">
              Primary Records &amp; Peer-Reviewed Literature
            </span>
            <ArchiveStamp label="VERIFIED CITATIONS" tone="lime" tilt={-2} />
          </div>
          <h1 className="mt-2 font-display-weird text-4xl font-bold text-[#F3EDE0] sm:text-5xl">
            Research Library
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#B6BDCE] sm:text-base">
            Every claim in The Unknown Archive traces back to verifiable primary documents,
            peer-reviewed scientific papers, official investigation reports, and open research
            datasets.
          </p>
        </div>

        {apiStatus && (
          <div className="ua-scrapbook-card rounded-lg px-4 py-2.5 text-xs text-[#9DA3B4]">
            <div className="flex items-center gap-2 font-semibold text-[#F3EDE0]">
              <Database className="h-3.5 w-3.5 text-[#A3E635]" />
              <span>
                {apiStatus.backendOnline ? 'Live FastAPI Archive Connected' : 'Local Verified Index'}
              </span>
            </div>
            <div className="font-typewriter mt-0.5 text-[10px] text-[#E68A3C]">
              {apiStatus.databaseMode}
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <section className="ua-dossier-surface rounded-lg p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A3E635]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, author, NASA, Nature..."
              aria-label="Search research library"
              className="w-full rounded border border-[#EFE4CE]/15 bg-[#07070B] py-2.5 pr-3 pl-10 text-sm text-[#F3EDE0] placeholder-[#686E82] focus:border-[#A3E635] focus:outline-none"
            />
          </div>

          <select
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value as '' | SourceType)}
            aria-label="Filter by source type"
            className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-3 py-2.5 text-sm text-[#F3EDE0]"
          >
            <option value="">All Source Types</option>
            {SOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={recordTier}
            onChange={(e) => setRecordTier(e.target.value as '' | RecordTier)}
            aria-label="Filter by record classification"
            className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-3 py-2.5 text-sm text-[#F3EDE0]"
          >
            <option value="">Primary &amp; Secondary (All)</option>
            {RECORD_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {tier}
              </option>
            ))}
          </select>

          <select
            value={mysterySlug}
            onChange={(e) => setMysterySlug(e.target.value)}
            aria-label="Filter by related investigation"
            className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-3 py-2.5 text-sm text-[#F3EDE0]"
          >
            <option value="">All Related Mysteries</option>
            {MYSTERIES.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#EFE4CE]/12 pt-3 text-xs text-[#9DA3B4]">
          <span className="font-typewriter">
            DISPLAYING <strong className="text-[#A3E635]">{filtered.length}</strong> OF{' '}
            {sources.length} INDEXED RECORDS
          </span>
          {(query || sourceType || recordTier || mysterySlug) && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 font-semibold text-[#E68A3C] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Sources Grid */}
      {filtered.length === 0 ? (
        <div className="ua-scrapbook-card rounded-lg p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-[#E68A3C]" />
          <h2 className="mt-3 font-display-weird text-2xl font-bold text-[#F3EDE0]">
            No Matching Records Found
          </h2>
          <p className="mt-1 text-sm text-[#9DA3B4]">
            Adjust your filter criteria or clear the search query.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((src) => (
            <article
              key={src.id}
              className="ua-scrapbook-card relative flex flex-col justify-between rounded-lg p-6 transition-all hover:border-[#A3E635]/45"
            >
              <PushPin color="#E68A3C" className="absolute top-3 right-3" />
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pr-5 text-[11px]">
                  <span
                    className={`font-typewriter rounded-sm border px-2.5 py-0.5 font-bold ${
                      src.recordTier === 'Primary Record'
                        ? 'border-[#A3E635]/40 bg-[#121D14] text-[#BEF264]'
                        : src.recordTier === 'Secondary Commentary'
                        ? 'border-white/15 bg-white/5 text-[#CBD5E1]'
                        : 'border-[#E68A3C]/40 bg-[#1F150E] text-[#FDBA74]'
                    }`}
                  >
                    {src.recordTier}
                  </span>
                  <span className="font-mono-archive text-[#9DA3B4]">
                    {src.sourceType} • {src.publicationDate}
                  </span>
                </div>

                <h2 className="mt-3 font-display-weird text-2xl font-bold leading-snug text-[#F3EDE0]">
                  {src.title}
                </h2>
                <p className="mt-1 text-xs font-semibold text-[#E68A3C]">{src.authorOrOrg}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">{src.summary}</p>
              </div>

              <div className="mt-5 space-y-3 border-t border-dashed border-[#EFE4CE]/12 pt-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[#9DA3B4]">
                  <span>Access: {src.accessInfo}</span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-typewriter inline-flex items-center gap-1 font-bold text-[#A3E635] hover:underline"
                  >
                    Open Original Record
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
                <div className="flex flex-wrap gap-2">
                  {src.relatedMysterySlugs.map((mSlug) => {
                    const m = MYSTERIES.find((item) => item.slug === mSlug);
                    return (
                      <Link
                        key={mSlug}
                        to={`/investigation/${mSlug}`}
                        className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-2.5 py-1 text-[11px] text-[#CBD5E1] hover:border-[#A3E635]/50 hover:text-white"
                      >
                        Dossier: {m?.title ?? mSlug}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Grounded Global AI Research Assistant */}
      <AIResearchAssistant />
    </div>
  );
}
