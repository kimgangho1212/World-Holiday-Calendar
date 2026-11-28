import { SITE_URL } from '@/lib/site';
import { localizedPath } from '@/lib/seo';

/** JSON-LD 구조화 데이터 (XSS 방지를 위해 '<' 이스케이프) */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

export function websiteJsonLd(locale: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    alternateName: 'World Holiday Calendar',
    url: `${SITE_URL}${localizedPath(locale, '/')}`,
    description,
    inLanguage: locale,
  };
}

export function holidayListJsonLd(args: { locale: string; path: string; name: string; description: string; items: { name: string; date: string }[] }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: args.name,
    description: args.description,
    url: `${SITE_URL}${localizedPath(args.locale, args.path)}`,
    itemListElement: args.items.slice(0, 60).map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'Event', name: it.name, startDate: it.date, endDate: it.date, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: args.name } },
    })),
  };
}

export function breadcrumbJsonLd(locale: string, crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE_URL}${localizedPath(locale, c.path)}` })),
  };
}
