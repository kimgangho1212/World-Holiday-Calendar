import { LOCALES, LOCALE_LABELS, isAppLocale } from '@/i18n/locales';
import { readSiteContentFresh } from '@/lib/content/store';
import { flattenMessages } from '@/lib/content/apply';
import { TextEditor } from '@/components/admin/text-editor';

async function loadMessages(locale: string): Promise<Record<string, unknown>> {
  return (await import(`../../../../../messages/${locale}.json`)).default;
}

export default async function AdminTextsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const sp = await searchParams;
  const lang = sp.lang && isAppLocale(sp.lang) ? sp.lang : 'ko';
  const [base, ko, content] = await Promise.all([loadMessages(lang), loadMessages('ko'), readSiteContentFresh()]);
  const enFallback = lang === 'en' ? {} : flattenMessages(await loadMessages('en'));
  const flat = { ...enFallback, ...flattenMessages(base) };
  return (
    <>
      <h1 className="text-xl font-bold">화면 문구</h1>
      <p className="text-sm text-muted-foreground">사이트에 보이는 글자를 언어별로 바꿉니다. 바꾼 칸만 저장되며 &lsquo;원래대로&rsquo;로 되돌릴 수 있어요. {'{'}중괄호{'}'} 안의 말(예: {'{year}'})은 숫자·이름이 들어갈 자리라 그대로 두세요.</p>
      <nav className="flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="언어">
        {LOCALES.map((l) => (
          <a key={l} href={`/admin/texts?lang=${l}`} className={'shrink-0 rounded-full border px-3 py-1.5 text-sm ' + (l === lang ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}>
            {LOCALE_LABELS[l]}
          </a>
        ))}
      </nav>
      <TextEditor key={lang} lang={lang} base={flat} reference={lang === 'ko' ? null : flattenMessages(ko)} overrides={content.messages[lang] ?? {}} />
    </>
  );
}
