import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { alternatesFor } from '@/lib/seo';
import { PRIVACY_EFFECTIVE_DATE, legalLang } from '@/data/legal';
import { getPrivacyDoc } from '@/lib/content/legal';

export async function generateMetadata({ params }: PageProps<'/[locale]/privacy'>): Promise<Metadata> {
  const { locale } = await params;
  const doc = await getPrivacyDoc(legalLang(locale));
  return { title: doc.title, description: doc.intro, alternates: alternatesFor(locale, '/privacy') };
}

const URL_RE = /((?:https?:\/\/|www\.)[^\s)]*[^\s).,])/;

/** 본문 속 주소를 링크로 바꿔 보여 준다 (split 결과의 홀수 번째가 주소) */
function withLinks(text: string) {
  return text.split(URL_RE).map((part, i) =>
    i % 2 === 1 ? (
      <a key={i} href={part.startsWith('http') ? part : `https://${part}`} className="text-primary underline-offset-2 hover:underline" rel="noopener noreferrer" target="_blank">{part}</a>
    ) : (
      part
    ),
  );
}

export default async function PrivacyPage({ params }: PageProps<'/[locale]/privacy'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = legalLang(locale);
  const doc = await getPrivacyDoc(lang);
  return (
    <article lang={lang} className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold">{doc.title}</h1>
        <p className="mt-2 text-sm leading-relaxed">{doc.intro}</p>
        <p className="mt-1 text-xs text-muted-foreground">{doc.effective}: <time dateTime={PRIVACY_EFFECTIVE_DATE}>{PRIVACY_EFFECTIVE_DATE}</time></p>
        {doc.otherLangNote && <p className="mt-1 text-xs text-muted-foreground">{doc.otherLangNote}</p>}
      </header>
      {doc.sections.map((s, i) => (
        <section key={i}>
          <h2 className="text-lg font-semibold">{s.title}</h2>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm leading-relaxed">
            {s.body.map((b, i) => <li key={i}>{withLinks(b)}</li>)}
          </ul>
        </section>
      ))}
      <p className="text-sm"><Link href="/contact" className="text-primary hover:underline">→ {lang === 'ko' ? '문의하기' : 'Contact'}</Link></p>
    </article>
  );
}
