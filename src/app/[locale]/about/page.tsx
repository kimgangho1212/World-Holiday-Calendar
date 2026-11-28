import { Fragment } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CALENDAR_SUPPORT, type CalendarSystem } from '@/lib/calendar/support-ranges';
import { yearRange } from '@/lib/calendar/year-range';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { alternatesFor } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]/about'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });
  return { title: t('title'), description: t('intro'), alternates: alternatesFor(locale, '/about') };
}

const STATUSES = ['official', 'expected', 'variable', 'unconfirmed', 'out_of_range', 'no_data'] as const;

export default async function AboutPage({ params }: PageProps<'/[locale]/about'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { min, max } = yearRange();
  return (
    <article className="prose-sm max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{t('about.title')}</h1>
        <p className="mt-2">{t('about.intro')}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t('site.nameEn')} ({t('site.short')}) · {t('site.slogan')} · {t('year.range', { min, max })}</p>
      </header>
      <section>
        <h2 className="text-lg font-semibold">{t('about.dataTitle')}</h2>
        <ol className="mt-2 space-y-1 text-sm">
          {(['data1', 'data2', 'data3', 'data4', 'data5'] as const).map((k) => <li key={k}>{t(`about.${k}`)}</li>)}
        </ol>
      </section>
      <section>
        <h2 className="text-lg font-semibold">{t('about.statusTitle')}</h2>
        <dl className="mt-2 grid grid-cols-[10rem_1fr] gap-2 text-sm">
          {STATUSES.map((s) => (<Fragment key={s}><dt className="font-medium">{t(`status.${s}`)}</dt><dd className="text-muted-foreground">{t(`status.${s}Desc`)}</dd></Fragment>))}
        </dl>
      </section>
      <section>
        <h2 className="text-lg font-semibold">{t('about.rangeTitle')}</h2>
        <Table className="mt-2">
          <THead><TR><TH>{t('detail.calendar')}</TH><TH>{t('common.year')}</TH><TH>Library</TH></TR></THead>
          <TBody>
            {(Object.keys(CALENDAR_SUPPORT) as CalendarSystem[]).map((k) => (
              <TR key={k}><TD>{t(`calendarSystem.${k}`)}</TD><TD className="tabular-nums">{CALENDAR_SUPPORT[k].start} – {CALENDAR_SUPPORT[k].end}</TD><TD className="text-xs text-muted-foreground">{CALENDAR_SUPPORT[k].library}</TD></TR>
            ))}
          </TBody>
        </Table>
      </section>
      <section>
        <h2 className="text-lg font-semibold">{t('about.licenseTitle')}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-muted-foreground">
          <li>date-holidays — ISC, holiday data CC BY-SA 4.0 (commenthol)</li>
          <li>Nager.Date — MIT (open source), public API</li>
          <li>korean-lunar-calendar — MIT (KASI-based data)</li>
          <li>date-chinese — MIT</li>
          <li>world-countries (mledoze/countries) — ODbL 1.0</li>
          <li>countries-and-timezones — MIT · flag-icons — MIT · Unicode CLDR — Unicode License</li>
          <li>world-atlas / Natural Earth — public domain</li>
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-semibold">{t('about.disclaimerTitle')}</h2>
        <p className="mt-2 text-sm">{t('about.disclaimer')}</p>
        <p className="mt-2 text-sm">{t('about.contact')}</p>
      </section>
    </article>
  );
}
