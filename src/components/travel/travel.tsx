import { getTranslations } from 'next-intl/server';
import { MapPin, Plane } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Flag } from '@/components/common/flag';
import { countryName, getCountry } from '@/lib/countries';
import { monthName } from '@/lib/format';
import { spotText, spotsForCountry, type TravelPick } from '@/lib/travel';
import { getTravelSpots } from '@/lib/content/travel';

/** 황금연휴 카드 안: 그 기간에 맞는 추천 여행지 */
export async function GoldenTravelPicks({ picks, locale, year }: { picks: TravelPick[]; locale: string; year: number }) {
  const t = await getTranslations('travel');
  return (
    <div className="mt-3 border-t border-border pt-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <MapPin className="size-3.5" aria-hidden /> {t('golden')}
      </p>
      {picks.length === 0 ? (
        <p className="text-xs text-muted-foreground">{t('none')}</p>
      ) : (
        <ul className="grid gap-1.5 sm:grid-cols-3">
          {picks.map(({ spot, domestic, flightHours }) => {
            const { name, blurb } = spotText(spot, locale);
            const c = getCountry(spot.country);
            const cname = c ? countryName(c, locale).replace(/\s*[(（].*[)）]$/, '') : spot.country;
            return (
              <li key={spot.id}>
                <Link
                  href={`/holidays/${spot.country.toLowerCase()}/${year}#travel`}
                  title={blurb}
                  className="flex h-full items-start gap-2 rounded-xl border border-border bg-background px-2.5 py-2 text-xs transition-colors hover:border-primary"
                >
                  <Flag code={spot.country} className="mt-0.5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{name}</span>
                    <span className="block text-muted-foreground">
                      {cname !== name && `${cname} · `}{domestic ? t('domestic') : t('flight', { hours: flightHours! })}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** 나라별 페이지: 대표 여행지 소개 */
export async function CountryTravel({ code, locale }: { code: string; locale: string }) {
  const t = await getTranslations('travel');
  const c = getCountry(code)!;
  const spots = spotsForCountry(code, await getTravelSpots());
  const name = countryName(c, locale);
  return (
    <section id="travel" aria-labelledby="travel-heading" className="scroll-mt-20 space-y-3">
      <h2 id="travel-heading" className="flex items-center gap-2 text-lg font-bold">
        <Plane className="size-5 text-primary" aria-hidden /> {t('countryTitle', { country: name })}
      </h2>
      {spots.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">{t('noData')}</p>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {spots.map((s) => {
              const { name: spotName, blurb } = spotText(s, locale);
              const months = [...s.months].sort((a, b) => a - b);
              return (
                <li key={s.id} className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <h3 className="font-semibold">{spotName}</h3>
                  <p className="mt-1 flex-1 text-sm text-muted-foreground">{blurb}</p>
                  <p className="mt-3 text-xs">
                    <span className="text-muted-foreground">{t('bestMonths')}</span>{' '}
                    <span className="font-medium">{months.map((m) => monthName(locale, m, 'short')).join(' · ')}</span>
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted-foreground">{t('disclaimer')}</p>
        </>
      )}
    </section>
  );
}
