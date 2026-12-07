import { PRIVACY } from '@/data/legal';
import { readSiteContentFresh } from '@/lib/content/store';
import { legalToText } from '@/lib/content/legal-text';
import { PrivacyEditor } from '@/components/admin/privacy-editor';

export default async function AdminPagesPage() {
  const c = await readSiteContentFresh();
  const docs = (['ko', 'en'] as const).map((lang) => ({
    lang,
    text: legalToText(c.pages.privacy[lang] ?? PRIVACY[lang]),
    defaultText: legalToText(PRIVACY[lang]),
    edited: !!c.pages.privacy[lang],
  }));
  return (
    <>
      <h1 className="text-xl font-bold">개인정보처리방침</h1>
      <p className="text-sm text-muted-foreground">
        맨 위 <code># 제목</code>, 그 아래 소개 문단, 섹션마다 <code>## 섹션 제목</code>, 항목은 <code>- </code>로 시작하는 줄로 씁니다. 한국어 외의 언어 화면에는 영어 본문이 나옵니다.
      </p>
      {docs.map((d) => <PrivacyEditor key={d.lang} {...d} />)}
    </>
  );
}
