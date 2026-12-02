import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, isLocale } from "./content";

type HomePageProps = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export async function generateMetadata({ params }: HomePageProps): Promise<{ title: string }> {
  const { locale: requestedLocale } = await params;
  if (!isLocale(requestedLocale)) {
    notFound();
  }

  return { title: getContent(requestedLocale).heroTitle };
}

export default async function HomePage({ params }: HomePageProps): Promise<React.JSX.Element> {
  const { locale: requestedLocale } = await params;
  if (!isLocale(requestedLocale)) {
    notFound();
  }

  const locale = requestedLocale;
  const page = getContent(locale);
  const alternateLocale = locale === "fr" ? "en" : "fr";

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <Link className="brand" href={`/${locale}`} aria-label={page.footerLabel}>
            <span className="brand-mark" aria-hidden="true">T</span>
            <span className="brand-copy">
              <span className="brand-name">{page.footerLabel}</span>
              <span className="brand-subtitle">{page.brandSubtitle}</span>
            </span>
          </Link>

          <nav className="main-nav" aria-label={page.navigationLabel}>
            {page.navigation.map((item) => (
              <a href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="language-switcher" role="group" aria-label={page.languageLabel}>
            <span className="language-current" aria-current="page">{locale.toUpperCase()}</span>
            <span className="language-divider" aria-hidden="true">/</span>
            <Link href={`/${alternateLocale}`} hrefLang={alternateLocale} lang={alternateLocale}>
              {alternateLocale.toUpperCase()}
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="la-ville" aria-labelledby="hero-title">
          <div className="hero-shape hero-shape-one" aria-hidden="true" />
          <div className="hero-shape hero-shape-two" aria-hidden="true" />
          <div className="shell hero-grid">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true" />{page.heroEyebrow}</p>
              <h1 id="hero-title">{page.heroTitle}</h1>
              <p className="hero-description">{page.heroDescription}</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#services">
                  {page.heroPrimary}<span aria-hidden="true">↗</span>
                </a>
                <a className="text-link" href="#plateforme">
                  {page.heroSecondary}<span aria-hidden="true">→</span>
                </a>
              </div>
              <p className="hero-footnote">
                <span className="footnote-line" aria-hidden="true" />
                {page.brandSubtitle}
              </p>
            </div>

            <div className="hero-art" role="img" aria-label={`${page.heroArtLabel} — ${page.heroArtCaption}`}>
              <div className="art-sun" />
              <div className="art-ring art-ring-one" />
              <div className="art-ring art-ring-two" />
              <div className="art-disc">
                <span className="art-disc-overline">{page.heroArtOverline}</span>
                <span className="art-disc-title">{page.heroArtLabel}</span>
                <span className="art-disc-caption">{page.heroArtCaption}</span>
              </div>
              <span className="art-orbit art-orbit-one" />
              <span className="art-orbit art-orbit-two" />
              <span className="art-orbit art-orbit-three" />
              <span className="art-caption" aria-hidden="true">{page.heroArtCaption}</span>
            </div>
          </div>
          <div className="hero-bottom shell" aria-hidden="true">
            <span>01</span><span className="hero-bottom-line" /><span>02</span>
          </div>
        </section>

        <section className="section-intro" id="plateforme" aria-labelledby="intro-title">
          <div className="shell">
            <div className="section-heading intro-heading">
              <div>
                <p className="eyebrow eyebrow-dark">{page.quickLinksLabel}</p>
                <h2 id="intro-title">{page.quickLinksTitle}</h2>
              </div>
              <p className="section-description">{page.quickLinksDescription}</p>
            </div>

            <div className="feature-grid" id="services">
              {page.cards.map((card, index) => (
                <article className="feature-card" key={card.title}>
                  <div className="feature-card-top">
                    <span className="feature-number">0{index + 1}</span>
                    <span className="card-category">{card.category}</span>
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <span className="card-status"><span aria-hidden="true" />{card.status}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="updates-section" id="actualites" aria-labelledby="updates-title">
          <div className="shell">
            <div className="section-heading updates-heading">
              <div>
                <p className="eyebrow eyebrow-dark">{page.updatesEyebrow}</p>
                <h2 id="updates-title">{page.updatesTitle}</h2>
              </div>
              <p className="section-description">{page.updatesDescription}</p>
            </div>

            <div className="updates-grid">
              {page.updateCards.map((card) => (
                <article className={`update-card update-card-${card.variant}`} key={card.title} id={card.id}>
                  <div className="update-card-art" aria-hidden="true">
                    <span className="update-art-symbol">{card.symbol}</span>
                  </div>
                  <div className="update-card-copy">
                    <p className="card-category">{card.category}</p>
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>
                    <span className="update-status">{card.status}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="notice-section" aria-labelledby="notice-title">
          <div className="shell notice-panel">
            <div className="notice-symbol" aria-hidden="true">i</div>
            <div>
              <h2 id="notice-title">{page.noticeTitle}</h2>
              <p>{page.noticeDescription}</p>
            </div>
            <span className="notice-decoration" aria-hidden="true">T</span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <Link className="brand footer-brand" href={`/${locale}`}>
            <span className="brand-mark" aria-hidden="true">T</span>
            <span className="brand-copy">
              <span className="brand-name">{page.footerLabel}</span>
              <span className="brand-subtitle">{page.brandSubtitle}</span>
            </span>
          </Link>
          <p>{page.footerNote}</p>
          <div className="footer-language"><span>{page.languageLabel}:</span> <strong>{page.languageName}</strong></div>
        </div>
        <div className="shell footer-bottom">
          <span>© {new Date().getFullYear()} {page.footerLabel}</span>
          <span>{page.brandSubtitle}</span>
        </div>
      </footer>
    </>
  );
}
