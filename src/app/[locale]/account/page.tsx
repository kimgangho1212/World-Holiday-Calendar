import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { createServerSupabase } from '@/lib/supabase/server';
import { isServiceRoleConfigured, isSupabaseConfigured } from '@/lib/supabase/config';
import { CountrySelect, Submit, WeekdayChecks, inputCls } from '@/components/tools/form-controls';
import { LOCALES, LOCALE_LABELS } from '@/i18n/locales';
import { weekdayNames } from '@/lib/format';
import { addVacation, deleteAccount, deleteVacation, saveNotification, saveWorkdays, signOut } from './actions';

export const metadata: Metadata = { robots: { index: false } };

export default async function AccountPage({ params }: PageProps<'/[locale]/account'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  if (!isSupabaseConfigured()) {
    return <p className="rounded-lg bg-muted p-4 text-sm">{t('auth.notConfigured')}</p>;
  }
  const sb = (await createServerSupabase())!;
  const { data } = await sb.auth.getUser();
  if (!data.user) redirect({ href: '/login', locale });
  const uid = data.user!.id;
  const [{ data: profile }, { data: favs }, { data: notes }, { data: vacations }] = await Promise.all([
    sb.from('profiles').select('work_weekdays, language').eq('user_id', uid).maybeSingle(),
    sb.from('favorites').select('countries(iso_alpha2, name_ko, name_en)').eq('user_id', uid),
    sb.from('notification_settings').select('days_before, is_enabled, countries(iso_alpha2)').eq('user_id', uid),
    sb.from('user_vacations').select('id, title, start_date, end_date').eq('user_id', uid).order('start_date'),
  ]);
  // 알림 발송 기능은 아직 구현되지 않았으므로 항상 '발송되지 않음' 안내를 표시한다 (docs/API_INTEGRATION.md 참고)
  const notifyReady = false;
  return (
    <div className="max-w-3xl space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('account.title')}</h1>
          <p className="text-sm text-muted-foreground">{data.user!.email}</p>
        </div>
        <form action={signOut}><button className="rounded-md border border-border px-3 py-1.5 text-sm">{t('nav.logout')}</button></form>
      </header>

      <section>
        <h2 className="font-semibold">{t('account.favorites')}</h2>
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {(favs ?? []).map((f, i) => {
            const c = f.countries as unknown as { iso_alpha2: string; name_ko: string; name_en: string };
            return <li key={i} className="rounded-full border border-border px-3 py-1">{locale === 'ko' ? c.name_ko : c.name_en}</li>;
          })}
          {!favs?.length && <li className="text-muted-foreground">{t('favorites.empty')}</li>}
        </ul>
      </section>

      <section>
        <h2 className="font-semibold">{t('account.workDays')} · {t('account.language')}</h2>
        <form action={saveWorkdays} className="mt-2 space-y-2">
          <WeekdayChecks name="wd" selected={profile?.work_weekdays ?? [1, 2, 3, 4, 5]} names={weekdayNames(locale)} />
          <select name="language" defaultValue={profile?.language ?? locale} className={inputCls}>
            {LOCALES.map((l) => <option key={l} value={l}>{LOCALE_LABELS[l]}</option>)}
          </select>
          <div><Submit>{t('actions.save')}</Submit></div>
        </form>
      </section>

      <section>
        <h2 className="font-semibold">{t('account.notifications')}</h2>
        {!notifyReady && <p className="mt-1 rounded-md bg-substitute-bg p-2 text-xs text-substitute">{t('account.notificationsUnavailable')}</p>}
        <form action={saveNotification} className="mt-2 flex flex-wrap items-end gap-2">
          <CountrySelect name="country" value="KR" locale={locale} label={t('common.country')} />
          <label className="flex flex-col gap-1 text-sm"><span>{t('account.daysBefore')}</span><input type="number" name="days" min={0} max={30} defaultValue={1} className={inputCls} /></label>
          <label className="inline-flex items-center gap-1 text-sm"><input type="checkbox" name="enabled" value="1" defaultChecked /> ON</label>
          <Submit>{t('actions.save')}</Submit>
        </form>
        <ul className="mt-2 text-sm text-muted-foreground">
          {(notes ?? []).map((n, i) => <li key={i}>{(n.countries as unknown as { iso_alpha2: string }).iso_alpha2} · D-{n.days_before} · {n.is_enabled ? 'ON' : 'OFF'}</li>)}
        </ul>
      </section>

      <section>
        <h2 className="font-semibold">{t('account.vacations')}</h2>
        <form action={addVacation} className="mt-2 flex flex-wrap items-end gap-2">
          <input name="title" required maxLength={100} placeholder="Title" className={inputCls} />
          <input type="date" name="start" required className={inputCls} />
          <input type="date" name="end" required className={inputCls} />
          <Submit>{t('actions.add')}</Submit>
        </form>
        <ul className="mt-2 space-y-1 text-sm">
          {(vacations ?? []).map((v) => (
            <li key={v.id} className="flex items-center gap-2">
              <span>{v.start_date} – {v.end_date} · {v.title}</span>
              <form action={deleteVacation}><input type="hidden" name="id" value={v.id} /><button className="text-xs text-holiday underline">{t('actions.delete')}</button></form>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-holiday/40 p-4">
        <h2 className="font-semibold text-holiday">{t('account.deleteAccount')}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t('account.deleteConfirm')}</p>
        {isServiceRoleConfigured() ? (
          <form action={deleteAccount} className="mt-2"><button className="rounded-md bg-holiday px-3 py-1.5 text-sm text-white">{t('account.deleteAccount')}</button></form>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">SUPABASE_SERVICE_ROLE_KEY required.</p>
        )}
      </section>
    </div>
  );
}
