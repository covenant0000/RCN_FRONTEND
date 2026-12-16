import { Link, useParams } from 'react-router-dom';
import { CalendarDays, MapPin, ArrowLeft, ExternalLink, ArrowRight } from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import NotFoundPage from './NotFoundPage';
import { CONFERENCES, getConferenceBySlug } from '../constants/conferences';

const ConferenceDetailPage = () => {
  const { slug } = useParams();
  const conference = getConferenceBySlug(slug);

  if (!conference) {
    return <NotFoundPage />;
  }

  const otherConferences = CONFERENCES.filter((c) => c.slug !== conference.slug);
  const isExternalRegister =
    conference.registerUrl && /^https?:\/\//i.test(conference.registerUrl);

  /**
   * Normalise the `about` field: accept either a plain string (legacy / other
   * conferences) or an array of paragraph strings (IEC and future entries).
   * Returns null when there is no content to show.
   */
  const aboutParagraphs = (() => {
    if (!conference.about) return null;
    if (Array.isArray(conference.about)) {
      const filtered = conference.about.filter(Boolean);
      return filtered.length > 0 ? filtered : null;
    }
    return conference.about.trim() ? [conference.about] : null;
  })();

  /**
   * Whether we have a valid image asset (non-empty string pointing to something
   * that isn't a stale placeholder).
   */
  const hasImage = Boolean(conference.image);

  /**
   * Show the About block only when there is text to show.
   * The image is shown inside the About block when it exists; never rendered
   * standalone.
   */
  const showAbout = Boolean(aboutParagraphs);

  return (
    <PublicLayout>
      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <div
        className="relative pt-28 pb-16 md:pt-36 md:pb-24 bg-primary-gradient text-white overflow-hidden"
        style={
          conference.image
            ? {
                backgroundImage: `url(${conference.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        {conference.image && (
          <div className="hero-overlay absolute inset-0" aria-hidden="true" />
        )}

        <div className="relative container-custom">
          {/* Breadcrumb */}
          <nav className="mb-5" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-white/60">
              <li>
                <Link
                  to="/"
                  className="hover:text-white transition-colors focus:outline-none focus:underline"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  to="/conferences"
                  className="hover:text-white transition-colors focus:outline-none focus:underline"
                >
                  RCN Global Conference
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#D4A84F] font-medium" aria-current="page">
                {conference.name}
              </li>
            </ol>
          </nav>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white tracking-tight">
            {conference.name}
          </h1>

          {conference.tagline && (
            <p className="mt-4 text-white/80 text-base sm:text-lg max-w-2xl leading-relaxed">
              {conference.tagline}
            </p>
          )}
        </div>
      </div>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <section className="section-padding bg-[#FAF8F2] dark:bg-[#0D1527] transition-colors">
        <div className="container-custom max-w-4xl mx-auto space-y-8">

          {/* Venue + Dates + Register row */}
          {(conference.venue || conference.dates || conference.registerUrl) && (
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              {(conference.dates || conference.venue) && (
                <div className="flex flex-col sm:flex-row flex-wrap gap-5 sm:gap-8">
                  {conference.dates && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                        <CalendarDays className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                          Dates
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-[#14213D] dark:text-white mt-0.5">
                          {conference.dates}
                        </p>
                      </div>
                    </div>
                  )}

                  {conference.venue && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D4A84F]/15 text-[#D4A84F] flex items-center justify-center shrink-0">
                        <MapPin className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] dark:text-gray-400">
                          Venue
                        </p>
                        <p className="text-sm sm:text-base font-semibold text-[#14213D] dark:text-white mt-0.5">
                          {conference.venue}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {conference.registerUrl && (
                isExternalRegister ? (
                  <a
                    href={conference.registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#D4A84F] hover:bg-[#E0BA68] text-[#14213D] font-semibold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
                  >
                    <span>Register</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    to={conference.registerUrl}
                    className="min-h-[44px] w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#D4A84F] hover:bg-[#E0BA68] text-[#14213D] font-semibold text-sm transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D4A84F]"
                  >
                    <span>Register</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )
              )}
            </div>
          )}

          {/* ── About section — rendered only when about text exists ─────── */}
          {showAbout && (
            <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 shadow-sm overflow-hidden">
              {hasImage ? (
                /*
                 * Two-column layout when an image is available:
                 * phone  → image stacked above text
                 * lg+    → image on the left, text on the right
                 */
                <div className="flex flex-col lg:flex-row">
                  {/* Image column */}
                  <div className="lg:w-2/5 shrink-0">
                    <div className="relative w-full aspect-[4/3] lg:h-full lg:min-h-[360px]">
                      <img
                        src={conference.image}
                        alt="International Eagles Conference"
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Text column */}
                  <div className="flex-1 p-6 sm:p-8">
                    <h2 className="font-display text-2xl font-bold text-[#14213D] dark:text-white mb-5">
                      About
                    </h2>
                    <div className="space-y-4 text-[#6B7280] dark:text-[#D1D5DB] text-base leading-relaxed">
                      {aboutParagraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /*
                 * Text-only layout when no image is available.
                 */
                <div className="p-6 sm:p-8">
                  <h2 className="font-display text-2xl font-bold text-[#14213D] dark:text-white mb-5">
                    About
                  </h2>
                  <div className="space-y-4 text-[#6B7280] dark:text-[#D1D5DB] text-base leading-relaxed">
                    {aboutParagraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Other conferences navigation block ───────────────────────── */}
          <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[rgba(20,33,61,0.08)] dark:border-white/10">
              <h2 className="font-display text-lg font-bold text-[#14213D] dark:text-white">
                RCN Global Conference
              </h2>
              <Link
                to="/conferences"
                className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 text-sm font-semibold text-[#D4A84F] hover:text-[#E0BA68] transition-colors focus:outline-none focus:underline"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>All Conferences</span>
              </Link>
            </div>

            <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {otherConferences.map((other) => (
                <Link
                  key={other.slug}
                  to={`/conferences/${other.slug}`}
                  className="min-h-[44px] flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAF8F2] dark:bg-[#0D1527] border border-[rgba(20,33,61,0.08)] dark:border-white/10 hover:border-[#D4A84F]/40 text-sm font-medium text-[#14213D] dark:text-white hover:text-[#D4A84F] dark:hover:text-[#D4A84F] transition-colors group"
                >
                  <span>{other.name}</span>
                  <ArrowRight
                    className="w-4 h-4 text-[#D4A84F] transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>

        </div>
      </section>
    </PublicLayout>
  );
};

export default ConferenceDetailPage;
