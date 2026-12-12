/**
 * RCN Anambra Events data.
 *
 * Required fields:   slug, name
 * Optional fields:   tagline, about, venue, dates, schedule, image, registerUrl
 *
 * Optional fields are intentionally empty — real details will be supplied later.
 * Do NOT invent or guess any values for the optional fields.
 */

export const OPTIONAL_ANAMBRA_EVENT_FIELDS = [
  'tagline',
  'about',
  'venue',
  'dates',
  'schedule',
  'image',
  'registerUrl',
];

export const ANAMBRA_EVENTS = [
  {
    slug: 'build-up-service',
    name: 'Build Up Service',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    schedule: '',
    image: '',
    registerUrl: '',
  },
  {
    slug: 'mentality-shift-class',
    name: 'Mentality Shift Class',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    schedule: '',
    image: '',
    registerUrl: '',
  },
  {
    slug: 'quiver-night',
    name: 'Quiver Night',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    schedule: '',
    image: '',
    registerUrl: '',
  },
];

/** Look up an event by its slug. Returns null when not found. */
export const getAnambraEventBySlug = (slug) =>
  ANAMBRA_EVENTS.find((e) => e.slug === slug) ?? null;

/**
 * Dev helper — prints which optional fields are still empty for each event.
 * Never rendered on the public site; call from a browser console or a dev
 * script to track progress as real details are added.
 *
 * Usage (browser console):
 *   import { logMissingAnambraEventFields } from '/src/constants/anambraEvents.js';
 *   logMissingAnambraEventFields();
 */
export const logMissingAnambraEventFields = () => {
  const report = ANAMBRA_EVENTS.map((ev) => ({
    slug: ev.slug,
    name: ev.name,
    emptyFields: OPTIONAL_ANAMBRA_EVENT_FIELDS.filter((f) => !ev[f]),
  }));

  if (import.meta.env?.DEV) {
    console.groupCollapsed('[Dev] Empty optional fields — RCN Anambra Events');
    report.forEach((item) => {
      console.info(
        `${item.name} (/events/${item.slug}):`,
        item.emptyFields.length > 0
          ? item.emptyFields.join(', ')
          : 'All fields filled ✓',
      );
    });
    console.groupEnd();
  }

  return report;
};
