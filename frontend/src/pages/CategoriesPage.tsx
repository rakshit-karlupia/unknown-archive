import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategories, fetchMysteries } from '../api/client';
import { ArchiveStamp } from '../components/auth/ArchiveStamp';
import { EvidenceBadge } from '../components/EvidenceBadge';
import { PushPin } from '../components/MysteryDecor';
import { CATEGORIES, MYSTERIES } from '../data';
import type { CategoryInfo, MysteryInvestigation } from '../types/archive';

export function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryInfo[]>(CATEGORIES);
  const [mysteries, setMysteries] = useState<MysteryInvestigation[]>(MYSTERIES);
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void fetchCategories().then(setCategories);
    void fetchMysteries().then(setMysteries);
  }, []);

  const toggleExpand = (slug: string) => {
    setExpandedCats((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-typewriter text-xs font-bold uppercase tracking-[0.18em] text-[#E68A3C]">
            12 Basement Divisions · {mysteries.length} Investigations
          </span>
          <ArchiveStamp label="SORTED WEIRDNESS" tone="lime" tilt={-2} />
        </div>
        <h1 className="mt-2 font-display-weird text-4xl font-bold text-[#F3EDE0] sm:text-5xl">
          Explore by Category
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#B6BDCE]">
          Twelve clear domains organizing humanity&apos;s unexplained questions—from classified
          military bases and time anomalies to secret societies, disappearances, and frontier
          science.
        </p>
      </div>

      <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-2">
        {categories.map((cat) => {
          const items = mysteries.filter(
            (m) => m.category === cat.slug || m.secondaryCategories?.includes(cat.slug)
          );
          const isExpanded = Boolean(expandedCats[cat.slug]);
          const visibleItems = isExpanded ? items : items.slice(0, 5);

          return (
            <section
              key={cat.slug}
              className="ua-scrapbook-card relative flex flex-col justify-between overflow-hidden rounded-lg"
            >
              <PushPin color="#D9534F" className="absolute top-3 right-3 z-10" />
              <div>
                <Link
                  to={`/explore?category=${cat.slug}`}
                  className="group block aspect-[16/10] overflow-hidden bg-[#07070B]"
                >
                  <img
                    src={cat.image}
                    alt={`${cat.number}. ${cat.name} visual plate`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="p-6 pb-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-display-weird text-2xl font-bold text-[#F3EDE0]">
                      {cat.number}. {cat.name}
                    </h2>
                    <span className="font-typewriter shrink-0 rounded-sm border border-[#A3E635]/40 bg-[#07070B] px-3 py-0.5 text-xs font-bold text-[#A3E635]">
                      {items.length} {items.length === 1 ? 'Dossier' : 'Dossiers'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#E68A3C]">{cat.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">{cat.description}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {cat.disciplines.map((d) => (
                      <span
                        key={d}
                        className="font-typewriter rounded border border-[#EFE4CE]/12 bg-[#07070B] px-2.5 py-0.5 text-[11px] text-[#B6BDCE]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6">
                <div className="space-y-2 border-t border-dashed border-[#EFE4CE]/12 pt-4">
                  {visibleItems.map((m) => (
                    <Link
                      key={m.slug}
                      to={`/investigation/${m.slug}`}
                      className="flex items-center justify-between gap-3 rounded border border-[#EFE4CE]/10 bg-[#07070B]/85 px-3.5 py-2.5 text-sm transition-colors hover:border-[#A3E635]/50 hover:bg-[#161423]"
                    >
                      <span className="truncate font-medium text-[#F3EDE0]">{m.title}</span>
                      <EvidenceBadge status={m.evidenceStatus} />
                    </Link>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
                  {items.length > 5 ? (
                    <button
                      type="button"
                      onClick={() => toggleExpand(cat.slug)}
                      className="font-typewriter inline-flex items-center gap-1 text-xs font-bold text-[#E68A3C] hover:underline"
                    >
                      {isExpanded ? (
                        <>
                          Show fewer <ChevronUp className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          Show all {items.length} dossiers <ChevronDown className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  ) : (
                    <span />
                  )}

                  <Link
                    to={`/explore?category=${cat.slug}`}
                    className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A3E635] hover:text-white transition-colors"
                  >
                    Open Division
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
