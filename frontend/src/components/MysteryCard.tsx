import { ArrowRight, Bookmark, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategoryBySlug } from '../data';
import { useBookmarks } from '../hooks/useBookmarks';
import type { MysteryInvestigation } from '../types/archive';
import { EvidenceBadge } from './EvidenceBadge';
import { PushPin } from './MysteryDecor';

interface MysteryCardProps {
  mystery: MysteryInvestigation;
  layout?: 'grid' | 'list';
}

const SLIGHT_TILTS = [
  'hover:rotate-[0.45deg]',
  'hover:-rotate-[0.45deg]',
  'hover:rotate-[0.35deg]',
];

export function MysteryCard({ mystery, layout = 'grid' }: MysteryCardProps) {
  const category = getCategoryBySlug(mystery.category);
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const saved = isBookmarked(mystery.slug);
  const caseCode = `ARC-${mystery.slug.slice(0, 4).toUpperCase()}`;
  const tiltClass = SLIGHT_TILTS[mystery.slug.length % SLIGHT_TILTS.length];

  if (layout === 'list') {
    return (
      <article className="group ua-scrapbook-card relative flex flex-col sm:flex-row overflow-hidden rounded-lg transition-all duration-300 hover:border-[#A3E635]/45 hover:-translate-y-0.5">
        <PushPin color="#D9534F" className="hidden sm:block absolute top-2.5 right-2.5 z-10" />
        <Link
          to={`/investigation/${mystery.slug}`}
          className="relative sm:w-72 shrink-0 overflow-hidden bg-[#07070B] border-b sm:border-b-0 sm:border-r border-[#EFE4CE]/10"
        >
          <img
            src={mystery.heroImage}
            alt={mystery.imageAlt}
            loading="lazy"
            className="h-48 sm:h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="font-typewriter absolute top-2.5 left-2.5 rounded-sm border border-[#EFE4CE]/35 bg-[#120F1C]/90 px-2 py-0.5 text-[10px] tracking-wider text-[#EFE4CE] backdrop-blur-sm">
            {caseCode}
          </span>
        </Link>
        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="font-typewriter text-[11px] font-medium tracking-wider uppercase text-[#E68A3C]">
                {category ? `DIV ${category.number} // ${category.name}` : mystery.category}
              </span>
              <div className="flex items-center gap-2 pr-4">
                <EvidenceBadge status={mystery.evidenceStatus} showPlainLabel />
                <button
                  type="button"
                  onClick={() => toggleBookmark(mystery.slug)}
                  aria-label={saved ? `Remove ${mystery.title} from saved dossiers` : `Save ${mystery.title} dossier`}
                  aria-pressed={saved}
                  title={saved ? 'Saved in bookmarks' : 'Bookmark dossier'}
                  className={`rounded border p-1.5 transition-colors ${
                    saved
                      ? 'border-[#A3E635]/60 bg-[#A3E635]/15 text-[#A3E635]'
                      : 'border-white/10 bg-[#07070B] text-[#9DA3B4] hover:border-[#EFE4CE]/30 hover:text-white'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
            <Link to={`/investigation/${mystery.slug}`}>
              <h3 className="font-display-weird text-2xl font-bold leading-snug text-[#F3EDE0] group-hover:text-[#A3E635] transition-colors">
                {mystery.title}
              </h3>
            </Link>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#CBD5E1]">
              {mystery.summary}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-[#EFE4CE]/12 pt-3.5 text-xs text-[#9DA3B4]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E68A3C]" aria-hidden="true" />
                {mystery.locationName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#A3E635]" aria-hidden="true" />
                {mystery.readingTimeMinutes} min read
              </span>
            </div>
            <Link
              to={`/investigation/${mystery.slug}`}
              className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:text-[#EFE4CE] transition-colors"
            >
              Inspect File
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group ua-scrapbook-card relative flex flex-col overflow-hidden rounded-lg transition-all duration-300 hover:-translate-y-1 ${tiltClass} hover:border-[#A3E635]/45`}
    >
      {/* File Tab Accent Strip */}
      <div className="flex items-center justify-between border-b border-[#EFE4CE]/10 bg-[#1B1628] px-3.5 py-2">
        <span className="font-typewriter text-[10px] tracking-widest text-[#EFE4CE]">
          {caseCode}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-handwritten text-xs text-[#9DA3B4]">
            {mystery.readingTimeMinutes}m read
          </span>
          <PushPin color={saved ? '#A3E635' : '#D9534F'} />
        </div>
      </div>

      {/* Preserved Original Image Frame */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#07070B]">
        <Link to={`/investigation/${mystery.slug}`} className="block h-full w-full">
          <img
            src={mystery.heroImage}
            alt={mystery.imageAlt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11101A] via-transparent to-transparent opacity-65" />
        </Link>
        <button
          type="button"
          onClick={() => toggleBookmark(mystery.slug)}
          aria-label={saved ? `Remove ${mystery.title} from saved dossiers` : `Save ${mystery.title} dossier`}
          aria-pressed={saved}
          title={saved ? 'Saved in bookmarks' : 'Bookmark dossier'}
          className={`absolute top-2.5 right-2.5 rounded border p-1.5 backdrop-blur-sm transition-colors ${
            saved
              ? 'border-[#A3E635]/65 bg-[#07070B]/90 text-[#A3E635]'
              : 'border-[#EFE4CE]/20 bg-[#07070B]/80 text-[#9DA3B4] hover:border-[#EFE4CE]/45 hover:text-white'
          }`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="font-typewriter text-[10px] font-medium uppercase tracking-wider text-[#E68A3C]">
              {category ? `DIV ${category.number} // ${category.name}` : mystery.category}
            </span>
            <EvidenceBadge status={mystery.evidenceStatus} />
          </div>

          <Link to={`/investigation/${mystery.slug}`}>
            <h3 className="font-display-weird text-xl font-bold leading-snug text-[#F3EDE0] group-hover:text-[#A3E635] transition-colors">
              {mystery.title}
            </h3>
          </Link>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#B6BDCE]">
            {mystery.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#EFE4CE]/12 pt-3.5 text-xs text-[#9DA3B4]">
          <span className="inline-flex items-center gap-1.5 truncate pr-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E68A3C]" aria-hidden="true" />
            <span className="truncate">{mystery.locationName}</span>
          </span>
          <Link
            to={`/investigation/${mystery.slug}`}
            className="font-typewriter inline-flex shrink-0 items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#A3E635] hover:text-[#EFE4CE] transition-colors"
          >
            Dossier
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
