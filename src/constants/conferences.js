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
    name: 'International Eagles Conference',
    tagline: '',
    about: [
      "The International Eagles Conference (IEC) began in 2013 with a clear spiritual mandate to gather believers from across the nations and intentionally disciple them in the apostolic order. Conceived as a platform for raising believers with depth, clarity, and the capacity to fulfill God's purposes in their generation, the conference is convened by Remnant Christian Network (RCN). It is a vision led by the Set Man, Dr. Arome Osayi & Reverend Dinna Osayi. Together, they steward the conference with a strong commitment to doctrinal soundness, spiritual depth, and apostolic integrity.",
      "From inception, IEC has been a strategic apostolic gathering for spiritual formation, leadership development, and global Christian engagement. The maiden edition which held in Makurdi-Benue state, Nigeria, had participants from within the nation.",
      "Since then, the conference has experienced consistent growth in reach, impact, and participation. Over the years, IEC has evolved into a truly international convocation, with delegates at various editions representing over 30 countries across the world and counting.",
      "Each edition of the conference is anchored on a carefully discerned theme, addressing timely spiritual, leadership, and Kingdom focused subjects relevant to believers navigating a rapidly changing global landscape. Through in-depth teaching, corporate worship, prayer, and prophetic impartation, IEC equips attendees to walk in spiritual maturity, purpose, and global relevance.",
      "IEC has remained consistent, impactful, and progressive since its inception. The vision continues to expand, with growing expectations for greater global influence, deeper spiritual impact and a stronger alignment of believers with God's eternal purposes in the years ahead.",
    ],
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
