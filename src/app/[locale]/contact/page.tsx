import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Bug, MessagesSquare, Mail } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { alternatesFor } from '@/lib/seo';
import { CONTACT_EMAIL } from '@/lib/site';
import { CONTACT, ISSUES_URL, legalLang } from '@/data/legal';

export async function generateMetadata({ params }: PageProps<'/[locale]/contact'>): Promise<Metadata> {
  const { locale } = await params;
  const doc = CONTACT[legalLang(locale)];
  return { title: doc.title, description: doc.intro, alternates: alternatesFor(locale, '/contact') };
}

export default async function ContactPage({ params }: PageProps<'/[locale]/contact'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = legalLang(locale);
  const doc = CONTACT[lang];
  const card = 'flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft';
  return (
    <article lang={lang} className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{doc.title}</h1>
        <p className="mt-2 text-sm leading-relaxed">{doc.intro}</p>
      </header>
      <ul className="grid gap-3">
        <li className={card}>
          <Mail className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 className="font-semibold">{doc.emailLabel}</h2>
            {CONTACT_EMAIL ? (
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-sm text-primary hover:underline">{CONTACT_EMAIL}</a>
            ) : (
              <p className="text-sm text-muted-foreground">{doc.noEmail}</p>
            )}
          </div>
        </li>
        <li className={card}>
          <MessagesSquare className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 className="font-semibold"><a href={ISSUES_URL} className="hover:underline" rel="noopener noreferrer" target="_blank">{doc.issuesLabel}</a></h2>
            <p className="text-sm text-muted-foreground">{doc.issuesDesc}</p>
          </div>
        </li>
        <li className={card}>
          <Bug className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 className="font-semibold"><Link href="/holidays" className="hover:underline">{doc.reportLabel}</Link></h2>
            <p className="text-sm text-muted-foreground">{doc.reportDesc}</p>
          </div>
        </li>
      </ul>
    </article>
  );
}
