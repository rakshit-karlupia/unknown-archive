import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Database,
  ExternalLink,
  Flame,
  FolderKanban,
  Globe2,
  Microscope,
  SearchCheck,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories, fetchDiscoveries, fetchMysteries } from '../api/client';
import { ArchiveBackground } from '../components/ArchiveBackground';
import { ArchiveStamp, HandwrittenNote } from '../components/auth/ArchiveStamp';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { MysteryCard } from '../components/MysteryCard';
import { PeekingEye, PushPin, SuspiciousDoodles } from '../components/MysteryDecor';
import {
  CATEGORIES,
  EVIDENCE_DEFINITIONS,
  MYSTERIES,
  RECENT_DISCOVERIES,
  RESEARCH_SOURCES,
  TRUSTED_INSTITUTIONS,
} from '../data';
import type {
  CategoryInfo,
  EvidenceStatus,
  MysteryInvestigation,
  RecentDiscovery,
} from '../types/archive';

const FEATURED_SLUGS = [
  'antarctica-beneath-the-ice',
  'area-51',
  'somerton-man',
  'lost-city-of-atlantis',
  'wow-signal',
  'dyatlov-pass',
];

const EVIDENCE_ORDER: EvidenceStatus[] = ['VERIFIED', 'UNRESOLVED', 'DEBATED', 'UNSUPPORTED'];

const STAGES = [
  {
    step: '01',
    title: 'Isolate the Record',
    description:
      'Every dossier begins with primary documentation—stating what happened, exact coordinates, dates, and why ordinary explanations initially fell short.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Audit the Evidence',
    description:
      'We separate verified measurements, declassified records, and physical telemetry from rumor—comparing competing theories side by side.',
    icon: SearchCheck,
  },
  {
    step: '03',
    title: 'Establish the Verdict',
    description:
      'Rather than mystifying facts, we translate peer-reviewed physics, archaeology, and forensics into clear, source-cited classifications.',
    icon: Microscope,
  },
];

export function HomePage() {
  const [mysteries, setMysteries] = useState<MysteryInvestigation[]>(MYSTERIES);
  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORIES);
  const [discoveries, setDiscoveries] = useState<RecentDiscovery[]>(RECENT_DISCOVERIES);

  useEffect(() => {
    void fetchMysteries().then(setMysteries);
    void fetchCategories().then(setCategories);
    void fetchDiscoveries().then(setDiscoveries);
  }, []);

  const featuredMysteries = useMemo(
    () =>
      FEATURED_SLUGS.map((slug) => mysteries.find((m) => m.slug === slug)).filter(
        (m): m is MysteryInvestigation => Boolean(m)
      ),
    [mysteries]
  );

  const popularMysteries = useMemo(
    () => [...mysteries].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 3),
    [mysteries]
  );

  const stats = useMemo(() => {
    const verified = mysteries.filter((m) => m.evidenceStatus === 'VERIFIED').length;
    const unresolved = mysteries.filter((m) => m.evidenceStatus === 'UNRESOLVED').length;
    return [
      { label: 'Indexed Dossiers', value: mysteries.length, code: 'FILE-TOTAL' },
      { label: 'Primary & Peer Sources', value: RESEARCH_SOURCES.length, code: 'SRC-CITED' },
      { label: 'Unresolved Cases', value: unresolved, code: 'STILL-WEIRD' },
      { label: 'Verified Facts', value: verified, code: 'CONFIRMED' },
    ];
  }, [mysteries]);

  return (
    <div className="bg-[#07070B]">
      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden border-b border-[#EFE4CE]/12">
        <ArchiveBackground />
        <div className="absolute inset-0 -z-20">
          <img
            src="/images/hero-archive.svg"
            alt="Archival composite of polar ice shelves, abyssal ocean trenches, and deep space telemetry."
            className="h-full w-full object-cover object-center opacity-22 grayscale-[20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#07070B]/70 via-[#0B0A14]/82 to-[#07070B]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07070B] via-[#07070B]/75 to-transparent" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8 max-w-3xl"
            >
              <div className="flex flex-wrap items-center gap-3">
                <ArchiveStamp label="THE ARCHIVE IS OPEN" tone="lime" tilt={-2} />
                <span className="font-handwritten text-base text-[#E68A3C]">
                  (unfortunately for your sleep schedule)
                </span>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 font-display-weird text-4xl font-bold leading-[1.04] tracking-tight text-[#F3EDE0] sm:text-5xl lg:text-6xl"
              >
                THE WORLD IS FULL OF QUESTIONS WE HAVEN&apos;T ANSWERED.
              </motion.h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#B6BDCE] sm:text-lg">
                Examine {mysteries.length} structured case files across classified operations, time
                anomalies, unsolved disappearances, secret societies, and frontier science—separating
                documented history from unsupported myth.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded border border-[#A3E635] bg-[#A3E635] px-6 py-3 text-sm font-bold text-[#07070B] shadow-[3px_4px_0px_rgba(0,0,0,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#BEF264]"
                >
                  Inspect {mysteries.length} Case Files
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/investigation-room"
                  className="inline-flex items-center gap-2 rounded border border-[#EFE4CE]/25 bg-[#12101D] px-5 py-3 text-sm font-semibold text-[#EFE4CE] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#A3E635]/60 hover:text-[#A3E635]"
                >
                  <FolderKanban className="h-4 w-4 text-[#A3E635]" aria-hidden="true" />
                  Investigation Desk
                </Link>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-2 rounded border border-white/15 bg-[#0C1428]/90 px-5 py-3 text-sm font-medium text-[#CBD5E1] transition-all duration-300 hover:border-[#E68A3C]/60 hover:text-white"
                >
                  <Globe2 className="h-4 w-4 text-[#E68A3C]" aria-hidden="true" />
                  Global Map
                </Link>
              </div>
            </motion.div>

            {/* Right Scrapbook Sticky Note & Doodles (Desktop) */}
            <div className="hidden lg:flex lg:col-span-4 flex-col items-end gap-5">
              <HandwrittenNote tilt={3} className="max-w-xs">
                Notice: Cases inside make absolutely no sense—until you check the primary footnotes.
                Proceed with curiosity.
              </HandwrittenNote>
              <SuspiciousDoodles className="w-52" />
              <PeekingEye label="basement watch active" />
            </div>
          </div>

          {/* LIVE ARCHIVE TELEMETRY / LEDGER STRIP */}
          <div className="mt-14 grid grid-cols-2 divide-x divide-y divide-dashed divide-[#EFE4CE]/12 border border-[#EFE4CE]/15 bg-[#11101A]/85 sm:grid-cols-4 sm:divide-y-0 rounded-lg overflow-hidden shadow-[4px_6px_0px_rgba(0,0,0,0.5)]">
            {stats.map((item) => (
              <div key={item.code} className="px-5 py-4">
                <div className="font-typewriter flex items-center justify-between text-[10px] tracking-[0.16em] text-[#E68A3C]">
                  <span>{item.code}</span>
                  <Database className="h-3 w-3 text-[#A3E635]/70" aria-hidden="true" />
                </div>
                <div className="mt-1.5 font-mono-archive text-2xl font-bold text-[#F3EDE0] sm:text-3xl">
                  {item.value}
                </div>
                <div className="mt-0.5 text-xs text-[#9DA3B4]">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED INVESTIGATIONS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-[#EFE4CE]/15 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-typewriter text-[11px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
                Priority Case Files
              </span>
              <span className="font-handwritten text-sm text-[#E68A3C]">
                (some questions refuse to stay buried)
              </span>
            </div>
            <h2 className="mt-1.5 font-display-weird text-3xl font-bold text-[#F3EDE0] sm:text-4xl">
              Featured Investigations
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-[#9DA3B4]">
              Six foundational dossiers spanning classified facilities, forensic cold cases, deep
              space signals, and polar geophysics.
            </p>
          </div>
          <Link
            to="/explore"
            className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:text-[#EFE4CE] transition-colors"
          >
            View all {mysteries.length} dossiers
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredMysteries.map((mystery) => (
            <MysteryCard key={mystery.slug} mystery={mystery} />
          ))}
        </div>
      </section>

      {/* POPULAR INVESTIGATIONS */}
      <section className="border-y border-[#EFE4CE]/10 bg-[#0B0A12]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-typewriter inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#D9534F]">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                Things Are Getting Suspicious
              </span>
              <h2 className="mt-1.5 font-display-weird text-3xl font-bold text-[#F3EDE0]">
                Most Explored Investigations
              </h2>
            </div>
            <Link
              to="/explore?sort=popular"
              className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9DA3B4] hover:text-[#A3E635] transition-colors"
            >
              Browse by popularity
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {popularMysteries.map((mystery) => (
              <MysteryCard key={mystery.slug} mystery={mystery} />
            ))}
          </div>
        </div>
      </section>

      {/* EVIDENCE RATING GUIDE STRIP */}
      <section className="border-b border-[#EFE4CE]/10 bg-[#07070B]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="font-typewriter text-[11px] font-bold uppercase tracking-[0.16em] text-[#E68A3C]">
                Stamp Protocol
              </span>
              <h2 className="mt-1 font-display-weird text-2xl font-bold text-[#F3EDE0] sm:text-3xl">
                How to Read Evidence Stamps
              </h2>
            </div>
            <Link
              to="/about"
              className="font-typewriter text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:underline"
            >
              Full Methodology →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EVIDENCE_ORDER.map((status) => {
              const def = EVIDENCE_DEFINITIONS[status];
              return (
                <Link
                  key={status}
                  to={`/explore?status=${status}`}
                  className="ua-scrapbook-card rounded-lg p-5 transition-all hover:-translate-y-0.5 hover:border-[#A3E635]/45"
                >
                  <EvidenceBadge status={status} showPlainLabel />
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">{def.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* EXHIBITION CATEGORY GRID (12-CATEGORY LAYOUT) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-[#EFE4CE]/15 pb-5">
          <div>
            <span className="font-typewriter text-[11px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
              12 Basement Divisions
            </span>
            <h2 className="mt-1.5 font-display-weird text-3xl font-bold text-[#F3EDE0] sm:text-4xl">
              Investigation Categories
            </h2>
          </div>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 rounded border border-[#EFE4CE]/20 bg-[#11101A] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#EFE4CE] transition-colors hover:border-[#A3E635]/50 hover:text-[#A3E635]"
          >
            Browse full index
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-x-7 gap-y-9 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const count = mysteries.filter(
              (m) => m.category === cat.slug || m.secondaryCategories?.includes(cat.slug)
            ).length;
            return (
              <Link
                key={cat.slug}
                to={`/explore?category=${cat.slug}`}
                className="group ua-scrapbook-card block rounded-lg overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[#A3E635]/45 focus:outline-none"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#07070B]">
                  <img
                    src={cat.image}
                    alt={`${cat.number}. ${cat.name} — ${cat.tagline}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11101A] via-transparent to-transparent opacity-80" />
                  <span className="font-typewriter absolute bottom-2.5 left-3 rounded-sm border border-[#EFE4CE]/25 bg-[#07070B]/88 px-2 py-0.5 text-[10px] font-bold text-[#A3E635]">
                    DIV-{cat.number}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display-weird text-xl font-bold text-[#F3EDE0] transition-colors group-hover:text-[#A3E635]">
                      {cat.name}
                    </h3>
                    <span className="font-typewriter shrink-0 text-[11px] text-[#E68A3C]">
                      {count} {count === 1 ? 'file' : 'files'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#9DA3B4] line-clamp-2">
                    {cat.tagline}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* RECENT DISCOVERIES */}
      <section className="border-y border-[#EFE4CE]/10 bg-[#0B0A12]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-typewriter text-[11px] font-bold uppercase tracking-[0.18em] text-[#E68A3C]">
                Fresh Clippings &amp; Papers
              </span>
              <h2 className="mt-1.5 font-display-weird text-3xl font-bold text-[#F3EDE0] sm:text-4xl">
                Recent Discoveries
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#9DA3B4]">
                Newly published papers and observational breakthroughs reshaping long-standing
                investigations.
              </p>
            </div>
            <Link
              to="/library"
              className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:text-[#EFE4CE] transition-colors"
            >
              Search Research Library
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {discoveries.slice(0, 3).map((item) => (
              <article
                key={item.id}
                className="ua-scrapbook-card relative flex flex-col justify-between rounded-lg p-6 transition-all hover:border-[#A3E635]/40"
              >
                <PushPin color="#E68A3C" className="absolute top-3 right-3" />
                <div>
                  <div className="font-typewriter flex items-center justify-between gap-2 pr-4 text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-[#A3E635]">
                      {item.discipline}
                    </span>
                    <span className="text-[#9DA3B4]">{item.date}</span>
                  </div>
                  <h3 className="mt-3 font-display-weird text-xl font-bold leading-snug text-[#F3EDE0]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold text-[#E68A3C]">{item.institution}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">{item.summary}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#EFE4CE]/12 pt-4 text-xs">
                  <Link
                    to={`/investigation/${item.relatedMysterySlug}`}
                    className="font-typewriter font-bold uppercase tracking-wider text-[#EFE4CE] hover:text-[#A3E635] transition-colors"
                  >
                    Open File →
                  </Link>
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#A3E635] hover:underline"
                  >
                    Source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* HOW WE INVESTIGATE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="font-typewriter text-[11px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
            Editorial &amp; Scientific Method
          </span>
          <h2 className="mt-1.5 font-display-weird text-3xl font-bold text-[#F3EDE0] sm:text-4xl">
            Investigative Protocol
          </h2>
          <p className="mt-2 text-sm text-[#9DA3B4]">
            Every dossier follows a strict three-stage workflow designed to replace speculation with
            verifiable inquiry.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.step}
                className="ua-scrapbook-card rounded-lg p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded border border-[#A3E635]/35 bg-[#07070B] text-[#A3E635]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-typewriter text-xl font-bold text-[#E68A3C]">
                    {stage.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display-weird text-2xl font-bold text-[#F3EDE0]">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">{stage.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* RESEARCH SOURCES */}
      <section className="border-t border-[#EFE4CE]/10 bg-[#0B0A12]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="font-typewriter inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E68A3C]">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Where We Actually Check Things
              </span>
              <h2 className="mt-1.5 font-display-weird text-3xl font-bold text-[#F3EDE0] sm:text-4xl">
                Primary Research Sources
              </h2>
              <p className="mt-1.5 text-sm text-[#9DA3B4]">
                All evidence classifications and citations are grounded in open public repositories
                and peer-reviewed literature.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TRUSTED_INSTITUTIONS.map((inst) => (
              <a
                key={inst.name}
                href={inst.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group ua-scrapbook-card flex flex-col justify-between rounded-lg p-5 transition-all hover:border-[#A3E635]/45"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-typewriter text-xs font-bold tracking-wider text-[#F3EDE0] group-hover:text-[#A3E635] transition-colors">
                      {inst.name}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#E68A3C]" />
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#CBD5E1]">{inst.fullName}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#9DA3B4]">{inst.focus}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
