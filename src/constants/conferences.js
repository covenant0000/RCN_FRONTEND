export const OPTIONAL_CONFERENCE_FIELDS = [
  'tagline',
  'about',
  'venue',
  'dates',
  'image',
  'registerUrl',
];

export const CONFERENCES = [
  {
    slug: 'iec',
    name: 'IEC',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    image: '',
    registerUrl: '',
  },
  {
    slug: 'eaglets',
    name: 'Eaglets Conference',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    image: '',
    registerUrl: '',
  },
  {
    slug: 'lioness',
    name: 'Lioness Conference',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    image: '',
    registerUrl: '',
  },
  {
    slug: 'ministers',
    name: 'Ministers Conference',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    image: '',
    registerUrl: '',
  },
  {
    slug: 'festival-of-glory',
    name: 'Festival of Glory',
    tagline: '',
    about: '',
    venue: '',
    dates: '',
    image: '',
    registerUrl: '',
  },
];

export const getConferenceBySlug = (slug) =>
  CONFERENCES.find((conf) => conf.slug === slug) || null;

/**
 * Dev helper: inspects each conference and prints which optional fields are still empty.
 * Intended for development use only; never rendered on the public site.
 */
export const logMissingConferenceFields = () => {
  const report = CONFERENCES.map((conf) => ({
    slug: conf.slug,
    name: conf.name,
    emptyFields: OPTIONAL_CONFERENCE_FIELDS.filter((field) => !conf[field]),
  }));

  if (import.meta.env?.DEV) {
    console.groupCollapsed('[Dev] Empty optional fields per conference');
    report.forEach((item) => {
      console.info(
        `${item.name} (/conferences/${item.slug}):`,
        item.emptyFields.length > 0 ? item.emptyFields.join(', ') : 'All fields filled'
      );
    });
    console.groupEnd();
  }

  return report;
};

export default CONFERENCES;
