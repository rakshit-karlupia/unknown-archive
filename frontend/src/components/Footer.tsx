import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArchiveStamp } from './auth/ArchiveStamp';
import { PeekingEye } from './MysteryDecor';

export function Footer() {
  return (
    <footer className="border-t border-[#EFE4CE]/10 bg-[#040407] text-[#9DA3B4]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/" className="inline-flex items-center gap-2.5 text-[#F3EDE0]">
                <Compass className="h-5 w-5 text-[#A3E635]" aria-hidden="true" />
                <span className="font-display-weird text-sm font-bold tracking-[0.16em]">
                  THE UNKNOWN ARCHIVE
                </span>
              </Link>
              <ArchiveStamp label="CONFIDENTIAL-ISH" tone="amber" tilt={-2} />
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#9DA3B4]">
              An odd little underground investigation club and research archive—examining enduring
              mysteries through primary documents, verified measurements, and peer-reviewed
              inquiry.
            </p>
            <p className="font-typewriter mt-4 text-[11px] text-[#E68A3C]">
              BASEMENT PROTOCOL // Verified measurements are kept separate from wild theories and
              coffee-stained rumors.
            </p>
            <div className="mt-4">
              <PeekingEye label="still checking footnotes..." />
            </div>
          </div>

          <div>
            <h3 className="font-typewriter text-xs font-bold uppercase tracking-[0.16em] text-[#EFE4CE]">
              Filing Cabinets
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/explore" className="hover:text-[#A3E635] transition-colors">
                  Explore Investigations
                </Link>
              </li>
              <li>
                <Link to="/categories" className="hover:text-[#A3E635] transition-colors">
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-[#A3E635] transition-colors">
                  Global Mystery Map
                </Link>
              </li>
              <li>
                <Link to="/investigation-room" className="hover:text-[#A3E635] transition-colors">
                  Investigation Room
                </Link>
              </li>
              <li>
                <Link to="/library" className="hover:text-[#A3E635] transition-colors">
                  Research Library
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#A3E635] transition-colors">
                  Methodology &amp; About
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-typewriter text-xs font-bold uppercase tracking-[0.16em] text-[#EFE4CE]">
              Evidence Stamps
            </h3>
            <ul className="mt-4 space-y-2 text-xs leading-relaxed">
              <li>
                <span className="font-typewriter font-bold text-[#A3E635]">VERIFIED:</span>{' '}
                Repeatable scientific or documentary support.
              </li>
              <li>
                <span className="font-typewriter font-bold text-[#E68A3C]">UNRESOLVED:</span>{' '}
                Real event or phenomenon with open questions.
              </li>
              <li>
                <span className="font-typewriter font-bold text-[#EFE4CE]">DEBATED:</span>{' '}
                Competing models with inconclusive data.
              </li>
              <li>
                <span className="font-typewriter font-bold text-[#D9534F]">UNSUPPORTED:</span>{' '}
                No reliable evidence supports the claim.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-dashed border-[#EFE4CE]/10 pt-6 text-xs text-[#686E82]">
          <span className="font-typewriter">
            THE UNKNOWN ARCHIVE — WEIRD QUESTIONS, REAL SOURCES
          </span>
          <span className="font-handwritten text-sm text-[#9DA3B4]">
            Citations link to NASA, NOAA, USGS, BAS, Smithsonian &amp; peer-reviewed journals.
          </span>
        </div>
      </div>
    </footer>
  );
}
