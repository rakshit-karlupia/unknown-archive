import {
  ArrowRight,
  Bookmark,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SearchX,
  Star,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { fetchCategories, fetchMysteries } from '../api/client';
import { ArchiveStamp, HandwrittenNote } from '../components/auth/ArchiveStamp';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { MysteryCard } from '../components/MysteryCard';
import { PushPin } from '../components/MysteryDecor';
import { CATEGORIES, EVIDENCE_DEFINITIONS, MYSTERIES } from '../data';
import { useBookmarks } from '../hooks/useBookmarks';
import type { CategoryInfo, EvidenceStatus, MysteryInvestigation } from '../types/archive';

const EVIDENCE_OPTIONS: Array<{ value: '' | EvidenceStatus; label: string }> = [
  { value: '', label: 'All Ratings' },
  { value: 'VERIFIED', label: 'Verified Fact' },
  { value: 'UNRESOLVED', label: 'Open Mystery' },
  { value: 'DEBATED', label: 'Debated' },
  { value: 'UNSUPPORTED', label: 'No Proof / Myth' },
];

const PAGE_SIZE = 18;

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mysteries, setMysteries] = useState<MysteryInvestigation[]>(MYSTERIES);
  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORIES);
  const { bookmarks } = useBookmarks();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [evidenceStatus, setEvidenceStatus] = useState<'' | EvidenceStatus>(
    (searchParams.get('status') as '' | EvidenceStatus) ?? ''
  );
  const [region, setRegion] = useState(searchParams.get('region') ?? '');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'title'>(
    (searchParams.get('sort') as 'popular' | 'recent' | 'title') ?? 'popular'
  );
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    void fetchMysteries().then(setMysteries);
    void fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    const catParam = searchParams.get('category') ?? '';
    const qParam = searchParams.get('q') ?? '';
    const statusParam = (searchParams.get('status') as '' | EvidenceStatus) ?? '';
    if (catParam !== category) setCategory(catParam);
    if (qParam !== query && qParam !== '') setQuery(qParam);
    if (statusParam !== evidenceStatus) setEvidenceStatus(statusParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [query, category, evidenceStatus, region, sortBy, onlyBookmarked]);

  const regions = useMemo(
    () => Array.from(new Set(mysteries.map((m) => m.region))).sort(),
    [mysteries]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = mysteries.filter((m) => {
      if (onlyBookmarked && !bookmarks.includes(m.slug)) return false;
      if (q) {
        const hay = `${m.title} ${m.subtitle} ${m.summary} ${m.locationName} ${m.region}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        category &&
        m.category !== category &&
        !m.secondaryCategories?.includes(category as CategoryInfo['slug'])
      ) {
        return false;
      }
      if (evidenceStatus && m.evidenceStatus !== evidenceStatus) return false;
      if (region && m.region !== region) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'recent') return b.updatedAt.localeCompare(a.updatedAt);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return b.popularityScore - a.popularityScore;
    });
  }, [mysteries, query, category, evidenceStatus, region, sortBy, onlyBookmarked, bookmarks]);

  const hasActiveFilter = Boolean(query || category || evidenceStatus || region || onlyBookmarked);
  const displayed = hasActiveFilter ? filtered : filtered.slice(0, visibleLimit);

  const spotlight =
    mysteries.find((m) => m.slug === 'antarctica-beneath-the-ice') ?? mysteries[0];

  const resetFilters = () => {
    setQuery('');
    setCategory('');
    setEvidenceStatus('');
    setRegion('');
    setOnlyBookmarked(false);
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-typewriter text-[11px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
              Cabinet Drawer 01–12 // {mysteries.length} Case Files
            </span>
            <ArchiveStamp label="OPEN FILES" tone="amber" tilt={-2} />
          </div>
          <h1 className="mt-2 font-display-weird text-4xl font-bold text-[#F3EDE0] sm:text-5xl">
            Explore Mysteries
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#B6BDCE]">
            Search and filter {mysteries.length} structured dossiers across classified operations,
            time anomalies, secret societies, unsolved disappearances, and science.
          </p>
        </div>

        <HandwrittenNote tilt={2} className="hidden lg:block max-w-[210px]">
          Cases that make absolutely no sense—sorted neatly for once.
        </HandwrittenNote>
      </div>

      {/* Featured Spotlight */}
      {spotlight && !hasActiveFilter && (
        <section className="ua-scrapbook-card relative mt-9 overflow-hidden rounded-lg">
          <PushPin color="#D9534F" className="hidden sm:block absolute top-3 right-3 z-10" />
          <div className="grid lg:grid-cols-12">
            <div className="relative lg:col-span-5 min-h-[230px] bg-[#07070B]">
              <img
                src={spotlight.heroImage}
                alt={spotlight.imageAlt}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#11101A]/95 hidden lg:block" />
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-9 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-typewriter inline-flex items-center gap-1.5 rounded-sm border border-[#A3E635]/40 bg-[#A3E635]/12 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#BEF264]">
                  <Star className="h-3.5 w-3.5" aria-hidden="true" />
                  Spotlight Case File
                </span>
                <EvidenceBadge status={spotlight.evidenceStatus} showPlainLabel />
              </div>
              <h2 className="mt-4 font-display-weird text-2xl sm:text-3xl font-bold text-[#F3EDE0]">
                {spotlight.title}
              </h2>
              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#CBD5E1]">
                {spotlight.summary}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  to={`/investigation/${spotlight.slug}`}
                  className="inline-flex items-center gap-2 rounded border border-[#A3E635] bg-[#A3E635] px-5 py-2.5 text-sm font-bold text-[#07070B] hover:bg-[#BEF264] transition-colors"
                >
                  Inspect Case File
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="font-typewriter text-xs text-[#E68A3C]">
                  {spotlight.locationName} · {spotlight.readingTimeMinutes} min read
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Quick Category Pills */}
      <section aria-label="Quick category filter" className="mt-8 space-y-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`rounded border px-3 py-1.5 text-xs font-bold transition-colors ${
              category === ''
                ? 'border-[#A3E635] bg-[#A3E635] text-[#07070B]'
                : 'border-[#EFE4CE]/15 bg-[#11101A] text-[#CBD5E1] hover:border-[#A3E635]/50 hover:text-white'
            }`}
          >
            All Categories ({mysteries.length})
          </button>
          {categories.map((c) => {
            const active = category === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCategory(active ? '' : c.slug)}
                className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#E68A3C] bg-[#E68A3C] text-[#07070B] font-bold'
                    : 'border-[#EFE4CE]/15 bg-[#11101A] text-[#CBD5E1] hover:border-[#E68A3C]/60 hover:text-white'
                }`}
              >
                {c.number}. {c.name}
              </button>
            );
          })}
        </div>

        {/* Quick Evidence Rating Pills + Bookmark Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-typewriter text-[11px] font-bold uppercase tracking-wider text-[#9DA3B4] mr-1">
            Stamp:
          </span>
          {EVIDENCE_OPTIONS.map((opt) => {
            const active = evidenceStatus === opt.value;
            const dot = opt.value ? EVIDENCE_DEFINITIONS[opt.value].dotColor : undefined;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => setEvidenceStatus(opt.value)}
                className={`inline-flex items-center gap-1.5 rounded border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#BEF264]'
                    : 'border-[#EFE4CE]/12 bg-[#07070B] text-[#9DA3B4] hover:border-[#EFE4CE]/30 hover:text-white'
                }`}
              >
                {dot && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: dot }}
                    aria-hidden="true"
                  />
                )}
                {opt.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded border px-3 py-1 text-xs font-medium transition-colors ${
              onlyBookmarked
                ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#BEF264]'
                : 'border-[#EFE4CE]/12 bg-[#07070B] text-[#9DA3B4] hover:border-[#EFE4CE]/30 hover:text-white'
            }`}
          >
            <Bookmark className={`h-3 w-3 ${onlyBookmarked ? 'fill-current' : ''}`} />
            Saved ({bookmarks.length})
          </button>
        </div>
      </section>

      {/* Filter & Controls Toolbar */}
      <section
        aria-label="Search and sort mysteries"
        className="ua-dossier-surface mt-5 rounded-lg p-4 sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A3E635]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title, location, region, or keyword (e.g., Area 51, Titor, Roanoke)..."
              aria-label="Search mysteries by title or location"
              className="w-full rounded border border-[#EFE4CE]/15 bg-[#07070B] py-2.5 pr-3 pl-10 text-sm text-[#F3EDE0] placeholder-[#686E82] focus:border-[#A3E635] focus:outline-none"
            />
          </div>

          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            aria-label="Filter by geographical region"
            className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-3 py-2.5 text-sm text-[#F3EDE0] focus:border-[#A3E635] focus:outline-none"
          >
            <option value="">All Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'recent' | 'title')}
            aria-label="Sort investigations"
            className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-3 py-2.5 text-sm text-[#F3EDE0] focus:border-[#A3E635] focus:outline-none"
          >
            <option value="popular">Sort: Most Explored</option>
            <option value="recent">Sort: Recently Updated</option>
            <option value="title">Sort: Alphabetical (A–Z)</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#EFE4CE]/12 pt-3.5 text-xs">
          <div className="flex items-center gap-3 text-[#CBD5E1]">
            <span className="font-typewriter">
              SHOWING <strong className="text-[#A3E635]">{displayed.length}</strong> /{' '}
              <strong className="text-white">{filtered.length}</strong> MATCHING FILES
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#E68A3C] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Clear all filters
              </button>
            )}
          </div>

          <div className="inline-flex rounded border border-[#EFE4CE]/15 bg-[#07070B] p-0.5">
            <button
              type="button"
              onClick={() => setLayout('grid')}
              aria-label="Grid view"
              aria-pressed={layout === 'grid'}
              className={`rounded p-1.5 transition-colors ${
                layout === 'grid' ? 'bg-[#1D182E] text-[#A3E635]' : 'text-[#9DA3B4]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayout('list')}
              aria-label="List view"
              aria-pressed={layout === 'list'}
              className={`rounded p-1.5 transition-colors ${
                layout === 'list' ? 'bg-[#1D182E] text-[#A3E635]' : 'text-[#9DA3B4]'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="ua-scrapbook-card mt-12 rounded-lg p-12 text-center">
          <SearchX className="mx-auto h-10 w-10 text-[#D9534F]" aria-hidden="true" />
          <h3 className="mt-3 font-display-weird text-2xl font-bold text-[#F3EDE0]">
            File Cabinet Empty for That Query
          </h3>
          <p className="mt-2 max-w-md mx-auto text-sm text-[#9DA3B4]">
            No dossiers matched your current combination of search terms, region, or stamp filters.
            Maybe the ghost hid them?
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {['Area 51', 'Somerton Man', 'MKUltra', 'Voynich'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  resetFilters();
                  setQuery(term);
                }}
                className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-3 py-1.5 text-xs text-[#CBD5E1] hover:border-[#A3E635]/50 hover:text-white"
              >
                Try &ldquo;{term}&rdquo;
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded bg-[#A3E635] px-5 py-2.5 text-sm font-bold text-[#07070B]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset &amp; Show All {mysteries.length} Files
          </button>
        </div>
      ) : (
        <>
          {layout === 'grid' ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayed.map((m) => (
                <MysteryCard key={m.slug} mystery={m} layout="grid" />
              ))}
            </div>
          ) : (
            <div className="mt-8 space-y-5">
              {displayed.map((m) => (
                <MysteryCard key={m.slug} mystery={m} layout="list" />
              ))}
            </div>
          )}

          {!hasActiveFilter && visibleLimit < filtered.length && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                className="rounded border border-[#A3E635]/45 bg-[#11101A] px-6 py-3 text-sm font-semibold text-[#F3EDE0] transition-colors hover:border-[#A3E635] hover:bg-[#1B1628]"
              >
                Load {Math.min(PAGE_SIZE, filtered.length - visibleLimit)} More Dossiers
              </button>
              <button
                type="button"
                onClick={() => setVisibleLimit(filtered.length)}
                className="rounded border border-[#EFE4CE]/15 bg-[#07070B] px-5 py-3 text-sm font-medium text-[#A3E635] hover:border-[#A3E635]/45"
              >
                Show All ({filtered.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
