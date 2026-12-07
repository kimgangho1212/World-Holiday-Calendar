import type { LegalDocOverride } from './types';

/**
 * 개인정보처리방침을 관리자가 글상자 하나로 편집할 수 있게 하는 간단한 글 형식.
 *   # 제목
 *   소개 문단 (여러 줄 가능)
 *   ## 1. 섹션 제목
 *   - 항목 한 줄
 */
export function legalToText(doc: { title: string; intro: string; sections: { title: string; body: string[] }[] }): string {
  const lines = [`# ${doc.title}`, '', doc.intro, ''];
  for (const s of doc.sections) {
    lines.push(`## ${s.title}`);
    for (const b of s.body) lines.push(`- ${b}`);
    lines.push('');
  }
  return lines.join('\n').trimEnd() + '\n';
}

export function parseLegalText(text: string): LegalDocOverride {
  let title = '';
  const intro: string[] = [];
  const sections: LegalDocOverride['sections'] = [];
  for (const rawLine of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      sections.push({ title: line.slice(3).trim().slice(0, 300), body: [] });
    } else if (line.startsWith('# ') && !title && sections.length === 0) {
      title = line.slice(2).trim().slice(0, 200);
    } else if (sections.length === 0) {
      intro.push(line);
    } else {
      const item = line.replace(/^[-*•]\s*/, '').slice(0, 5000);
      if (item) sections[sections.length - 1].body.push(item);
    }
  }
  return { title, intro: intro.join(' ').slice(0, 5000), sections: sections.slice(0, 50).map((s) => ({ ...s, body: s.body.slice(0, 50) })) };
}
