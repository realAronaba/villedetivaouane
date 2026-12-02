export const locales = ["fr", "en"] as const;

export type Locale = (typeof locales)[number];

type ContentCard = {
  category: string;
  title: string;
  description: string;
  status: string;
};

type UpdateCard = ContentCard & {
  symbol: string;
  variant: "news" | "calendar" | "heritage";
  id: string;
};

type SiteContent = {
  languageName: string;
  title: string;
  description: string;
  skipLink: string;
  navigationLabel: string;
  navigation: { label: string; href: string }[];
  languageLabel: string;
  brandSubtitle: string;
  heroEyebrow: string;
  heroTitle: string;
  heroDescription: string;
  heroPrimary: string;
  heroSecondary: string;
  heroArtLabel: string;
  heroArtOverline: string;
  heroArtCaption: string;
  quickLinksLabel: string;
  quickLinksTitle: string;
  quickLinksDescription: string;
  cards: ContentCard[];
  updatesEyebrow: string;
  updatesTitle: string;
  updatesDescription: string;
  updateCards: UpdateCard[];
  noticeTitle: string;
  noticeDescription: string;
  footerNote: string;
  footerLabel: string;
};

const content: Record<Locale, SiteContent> = {
  fr: {
    languageName: "Français",
    title: "Ville de Tivaouane — Plateforme institutionnelle",
    description:
      "Retrouvez bientôt les informations, services et publications de la Ville de Tivaouane dans un espace clair et accessible.",
    skipLink: "Aller au contenu principal",
    navigationLabel: "Navigation principale",
    navigation: [
      { label: "La ville", href: "#la-ville" },
      { label: "Services", href: "#services" },
      { label: "Actualités", href: "#actualites" },
      { label: "Agenda", href: "#agenda" },
    ],
    languageLabel: "Langue",
    brandSubtitle: "Plateforme institutionnelle",
    heroEyebrow: "Bienvenue à Tivaouane",
    heroTitle: "La ville, ses idées, ses habitants.",
    heroDescription:
      "Un espace commun pour découvrir la vie locale, suivre les projets et retrouver les informations de la commune.",
    heroPrimary: "Explorer les rubriques",
    heroSecondary: "À propos de la plateforme",
    heroArtLabel: "Tivaouane",
    heroArtOverline: "VILLE & COMMUNAUTÉ",
    heroArtCaption: "Une ville en partage",
    quickLinksLabel: "La plateforme",
    quickLinksTitle: "Les informations utiles, au même endroit.",
    quickLinksDescription:
      "Les contenus publiés ici seront validés par la commune. Les rubriques se rempliront au fur et à mesure de leur mise en service.",
    cards: [
      {
        category: "Vie municipale",
        title: "La commune vous informe",
        description: "Annonces, communiqués et informations pratiques à retrouver dans cet espace.",
        status: "Rubrique en préparation",
      },
      {
        category: "Services",
        title: "Des repères pour vos démarches",
        description: "Les renseignements et services municipaux seront présentés de façon simple et accessible.",
        status: "Rubrique en préparation",
      },
      {
        category: "Projets",
        title: "Suivre les initiatives locales",
        description: "Les projets et réalisations seront partagés ici après validation des informations.",
        status: "Rubrique en préparation",
      },
    ],
    updatesEyebrow: "Au fil de la ville",
    updatesTitle: "À découvrir bientôt",
    updatesDescription:
      "Les prochaines publications, dates et informations apparaîtront après validation par les services de la Ville.",
    updateCards: [
      {
        category: "Actualités",
        title: "Les nouvelles de Tivaouane",
        description: "Retrouvez les annonces et informations de la commune dès leur publication.",
        status: "Bientôt disponible",
        symbol: "✳",
        variant: "news",
        id: "publication-news",
      },
      {
        category: "Agenda",
        title: "Les rendez-vous à venir",
        description: "Un calendrier des rendez-vous publics sera proposé dans cette rubrique.",
        status: "Bientôt disponible",
        symbol: "◷",
        variant: "calendar",
        id: "agenda",
      },
      {
        category: "Patrimoine & culture",
        title: "Mieux connaître la ville",
        description: "Des contenus pour découvrir l'histoire, le patrimoine et la vie culturelle locale.",
        status: "Bientôt disponible",
        symbol: "⌂",
        variant: "heritage",
        id: "patrimoine",
      },
    ],
    noticeTitle: "Une plateforme en construction",
    noticeDescription:
      "Cette première version présente les rubriques à venir. Les informations officielles seront ajoutées par la commune après vérification.",
    footerNote: "Une plateforme pensée pour informer et rapprocher les habitants de leur ville.",
    footerLabel: "Ville de Tivaouane",
  },
  en: {
    languageName: "English",
    title: "City of Tivaouane — Civic platform",
    description:
      "The City of Tivaouane's information, services and publications will soon be available in a clear, accessible space.",
    skipLink: "Skip to main content",
    navigationLabel: "Main navigation",
    navigation: [
      { label: "The city", href: "#la-ville" },
      { label: "Services", href: "#services" },
      { label: "News", href: "#actualites" },
      { label: "Calendar", href: "#agenda" },
    ],
    languageLabel: "Language",
    brandSubtitle: "Civic platform",
    heroEyebrow: "Welcome to Tivaouane",
    heroTitle: "The city, its ideas, its people.",
    heroDescription:
      "A shared space to discover local life, follow projects and find information from the municipality.",
    heroPrimary: "Explore the sections",
    heroSecondary: "About this platform",
    heroArtLabel: "Tivaouane",
    heroArtOverline: "CITY & COMMUNITY",
    heroArtCaption: "A city we share",
    quickLinksLabel: "The platform",
    quickLinksTitle: "Useful information, all in one place.",
    quickLinksDescription:
      "Content published here will be reviewed by the municipality. Sections will open as they become available.",
    cards: [
      {
        category: "Municipal life",
        title: "Updates from the city",
        description: "Announcements, notices and practical information will be gathered in this section.",
        status: "Section in preparation",
      },
      {
        category: "Services",
        title: "Guidance for your requests",
        description: "Municipal information and services will be presented in a simple, accessible way.",
        status: "Section in preparation",
      },
      {
        category: "Projects",
        title: "Follow local initiatives",
        description: "Projects and achievements will be shared here once the information is approved.",
        status: "Section in preparation",
      },
    ],
    updatesEyebrow: "Around the city",
    updatesTitle: "Coming soon",
    updatesDescription:
      "News, dates and public information will appear after they have been reviewed by the city's services.",
    updateCards: [
      {
        category: "News",
        title: "News from Tivaouane",
        description: "Find announcements and municipal updates as they are published.",
        status: "Coming soon",
        symbol: "✳",
        variant: "news",
        id: "publication-news",
      },
      {
        category: "Calendar",
        title: "Upcoming events",
        description: "A calendar of public events will be available in this section.",
        status: "Coming soon",
        symbol: "◷",
        variant: "calendar",
        id: "agenda",
      },
      {
        category: "Heritage & culture",
        title: "Get to know the city",
        description: "Discover local history, heritage and cultural life.",
        status: "Coming soon",
        symbol: "⌂",
        variant: "heritage",
        id: "patrimoine",
      },
    ],
    noticeTitle: "A platform in progress",
    noticeDescription:
      "This first version introduces sections to come. Official information will be added by the municipality after review.",
    footerNote: "A platform designed to inform and bring residents closer to their city.",
    footerLabel: "City of Tivaouane",
  },
};

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}

export function getContent(locale: Locale): SiteContent {
  switch (locale) {
    case "fr":
      return content.fr;
    case "en":
      return content.en;
  }
}
