import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent, isLocale, locales } from "./content";
import "./site.css";

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

export const dynamicParams = false;

export function generateStaticParams(): { locale: string }[] {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale: requestedLocale } = await params;
  if (!isLocale(requestedLocale)) {
    notFound();
  }

  const page = getContent(requestedLocale);
  return {
    title: { default: page.title, template: `%s | ${page.footerLabel}` },
    description: page.description,
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps): Promise<React.JSX.Element> {
  const { locale: requestedLocale } = await params;
  if (!isLocale(requestedLocale)) {
    notFound();
  }

  const page = getContent(requestedLocale);

  return (
    <html lang={requestedLocale}>
      <body>
        <a className="skip-link" href="#main">
          {page.skipLink}
        </a>
        {children}
      </body>
    </html>
  );
}
