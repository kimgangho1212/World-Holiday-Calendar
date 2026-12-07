import 'server-only';
import { PRIVACY, type LegalLang } from '@/data/legal';
import { getSiteContent } from './store';

/** 개인정보처리방침 본문 (관리자 페이지에서 고친 내용이 있으면 그것) */
export async function getPrivacyDoc(lang: LegalLang) {
  const base = PRIVACY[lang];
  const o = (await getSiteContent()).pages.privacy[lang];
  return o ? { ...base, title: o.title || base.title, intro: o.intro, sections: o.sections } : base;
}
