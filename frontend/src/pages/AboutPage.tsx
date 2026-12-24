import { BookCheck, Compass, Database, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArchiveStamp, HandwrittenNote } from '../components/auth/ArchiveStamp';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { EVIDENCE_DEFINITIONS, TRUSTED_INSTITUTIONS } from '../data';
import type { EvidenceStatus } from '../types/archive';

const STATUS_KEYS: EvidenceStatus[] = ['VERIFIED', 'UNRESOLVED', 'DEBATED', 'UNSUPPORTED'];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <header className="flex flex-wrap items-start justify-between gap-6">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-typewriter text-xs font-bold uppercase tracking-[0.18em] text-[#A3E635]">
              Editorial Charter &amp; Methodology
            </span>
            <ArchiveStamp label="WEIRD BUT RIGOROUS" tone="amber" tilt={-2} />
          </div>
          <h1 className="mt-2 font-display-weird text-4xl font-bold text-[#F3EDE0] sm:text-5xl">
            Make the Unknown Understandable
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#CBD5E1]">
            THE UNKNOWN ARCHIVE is a digital museum and scientific discovery platform dedicated to
            investigating humanity&apos;s enduring mysteries without sensationalism. Whether examining
            subglacial Antarctic lakes, relativistic spacetime, or Himalayan bioarchaeology, we
            separate verified facts from open questions and unsupported speculation.
          </p>
        </div>

        <HandwrittenNote tilt={3} className="hidden md:block max-w-[200px]">
          Rule #1 in the basement: weird questions deserve real citations.
        </HandwrittenNote>
      </header>

      {/* Evidence Classification Methodology */}
      <section className="ua-scrapbook-card rounded-lg p-7">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#A3E635]" />
          <h2 className="font-display-weird text-3xl font-bold text-[#F3EDE0]">
            Evidence Classification System
          </h2>
        </div>
        <p className="mt-2 text-sm text-[#9DA3B4]">
          Every investigation carries an explicit stamp explaining why it was assigned. We never
          label an unexplained event as supernatural.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {STATUS_KEYS.map((key) => (
            <div
              key={key}
              className="rounded border border-[#EFE4CE]/12 bg-[#07070B] p-5 space-y-2.5"
            >
              <EvidenceBadge status={key} size="md" />
              <p className="text-sm leading-relaxed text-[#CBD5E1]">
                {EVIDENCE_DEFINITIONS[key].description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Research Principles */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="ua-scrapbook-card rounded-lg p-6">
          <BookCheck className="h-6 w-6 text-[#A3E635]" />
          <h3 className="mt-4 font-display-weird text-2xl font-bold text-[#F3EDE0]">
            Primary Sources First
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9DA3B4]">
            Historical logs, radar datasets, ancient texts, and peer-reviewed publications are cited
            directly—and never fabricated.
          </p>
        </div>

        <div className="ua-scrapbook-card rounded-lg p-6">
          <Compass className="h-6 w-6 text-[#E68A3C]" />
          <h3 className="mt-4 font-display-weird text-2xl font-bold text-[#F3EDE0]">
            Balanced Theory Audits
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9DA3B4]">
            Competing explanations display supporting evidence, contradicting evidence, and real
            scientific limitations without invented percentages.
          </p>
        </div>

        <div className="ua-scrapbook-card rounded-lg p-6">
          <Database className="h-6 w-6 text-[#A3E635]" />
          <h3 className="mt-4 font-display-weird text-2xl font-bold text-[#F3EDE0]">
            PostGIS &amp; Open APIs
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9DA3B4]">
            Built with React, TypeScript, MapLibre GL JS, Chart.js, Three.js, and a Python FastAPI
            + PostgreSQL/PostGIS geospatial backend.
          </p>
        </div>
      </section>

      {/* Trusted Institutions */}
      <section className="ua-scrapbook-card rounded-lg p-7">
        <h2 className="font-display-weird text-3xl font-bold text-[#F3EDE0]">
          Institutional &amp; Scientific Integrations
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {TRUSTED_INSTITUTIONS.map((inst) => (
            <a
              key={inst.name}
              href={inst.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-3 rounded border border-[#EFE4CE]/12 bg-[#07070B] p-4 hover:border-[#A3E635]/50 transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-[#F3EDE0]">{inst.fullName}</div>
                <div className="mt-1 text-xs text-[#9DA3B4]">{inst.focus}</div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-[#A3E635]" />
            </a>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="rounded bg-[#A3E635] px-5 py-2.5 text-sm font-bold text-[#07070B]"
          >
            Explore Investigations
          </Link>
          <Link
            to="/library"
            className="rounded border border-[#EFE4CE]/20 bg-[#07070B] px-5 py-2.5 text-sm font-semibold text-[#F3EDE0] hover:border-[#A3E635]"
          >
            Browse Research Library
          </Link>
        </div>
      </section>
    </div>
  );
}
