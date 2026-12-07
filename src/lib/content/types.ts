import { z } from 'zod';

/**
 * 관리자 페이지에서 고친 사이트 내용 (Vercel Blob 비공개 저장소의 JSON 한 파일).
 * 코드에 들어 있는 기본값 위에 "바뀐 것만" 덮어쓰는 구조라, 이 파일이 비어 있으면 사이트는 원래 모습 그대로다.
 */

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const str = (max: number) => z.string().trim().max(max);

export const HOLIDAY_EDIT_TYPES = ['public', 'substitute', 'temporary', 'bridge', 'workday', 'observance'] as const;

/** 계산된 공휴일 한 개를 고치거나 숨김 (날짜 + 현지 이름으로 찾음) */
export const holidayOverrideSchema = z.object({
  country: z.string().regex(/^[A-Z]{2}$/),
  date: z.string().regex(ISO),
  match: str(200).min(1),
  hidden: z.boolean().optional(),
  nameLocal: str(200).optional(),
  nameKo: str(200).optional(),
  nameEn: str(200).optional(),
  note: str(1000).optional(),
});

/** 관리자가 새로 추가한 공휴일 (임시공휴일 등) */
export const holidayAddSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{4,40}$/),
  country: z.string().regex(/^[A-Z]{2}$/),
  date: z.string().regex(ISO),
  nameLocal: str(200).min(1),
  nameKo: str(200).optional(),
  nameEn: str(200).optional(),
  type: z.enum(HOLIDAY_EDIT_TYPES),
  note: str(1000).optional(),
});

const bi = z.object({ ko: str(200), en: str(200) });
const biLong = z.object({ ko: str(600), en: str(600) });

export const travelSpotSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{2,40}$/),
  country: z.string().regex(/^[A-Z]{2}$/),
  name: bi,
  blurb: biLong,
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  months: z.array(z.number().int().min(1).max(12)).max(12),
});

export const AD_PLACEMENTS = ['home', 'country', 'footer'] as const;
export const AD_PLACEMENT_LABELS: Record<(typeof AD_PLACEMENTS)[number], string> = {
  home: '첫 화면 가운데',
  country: '나라별 공휴일 페이지',
  footer: '모든 페이지 맨 아래',
};
export const AD_KINDS = ['image', 'html', 'adsense'] as const;

export const adUnitSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{4,40}$/),
  name: str(100).min(1),
  placement: z.enum(AD_PLACEMENTS),
  kind: z.enum(AD_KINDS),
  enabled: z.boolean(),
  imageUrl: str(1000).optional(),
  linkUrl: str(1000).optional(),
  alt: str(200).optional(),
  html: z.string().max(20_000).optional(),
  height: z.number().int().min(50).max(1000).optional(),
  adsenseSlot: z.string().regex(/^\d{0,20}$/).optional(),
  startDate: z.string().regex(ISO).optional().or(z.literal('')),
  endDate: z.string().regex(ISO).optional().or(z.literal('')),
});

const legalDocSchema = z.object({
  title: str(200),
  intro: str(5000),
  sections: z.array(z.object({ title: str(300), body: z.array(str(5000)).max(50) })).max(50),
});

export const siteContentSchema = z.object({
  version: z.literal(1).default(1),
  updatedAt: z.string().optional(),
  /** 언어별 화면 문구 덮어쓰기: { ko: { 'home.title': '...' } } */
  messages: z.record(z.string(), z.record(z.string(), z.string().max(5000))).default({}),
  holidays: z
    .object({
      overrides: z.array(holidayOverrideSchema).default([]),
      added: z.array(holidayAddSchema).default([]),
    })
    .default({ overrides: [], added: [] }),
  travel: z
    .object({
      /** 기본 여행지 고침 (id 기준) */
      edited: z.record(z.string(), travelSpotSchema).default({}),
      hidden: z.array(z.string()).default([]),
      added: z.array(travelSpotSchema).default([]),
    })
    .default({ edited: {}, hidden: [], added: [] }),
  ads: z
    .object({
      /** 전체 광고 스위치. 꺼져 있으면 어떤 광고도 나오지 않는다. */
      enabled: z.boolean().default(false),
      adsenseClientId: z.string().regex(/^(ca-pub-\d{10,20})?$/).default(''),
      units: z.array(adUnitSchema).default([]),
    })
    .default({ enabled: false, adsenseClientId: '', units: [] }),
  /** 개인정보처리방침 본문 (언어별, 없으면 코드 기본값) */
  pages: z
    .object({
      privacy: z.object({ ko: legalDocSchema.optional(), en: legalDocSchema.optional() }).default({}),
    })
    .default({ privacy: {} }),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type HolidayOverride = z.infer<typeof holidayOverrideSchema>;
export type HolidayAdd = z.infer<typeof holidayAddSchema>;
export type AdUnitConfig = z.infer<typeof adUnitSchema>;
export type AdPlacement = (typeof AD_PLACEMENTS)[number];
export type LegalDocOverride = z.infer<typeof legalDocSchema>;

export function emptyContent(): SiteContent {
  return siteContentSchema.parse({});
}

/** 저장된 JSON이 깨져 있어도 사이트가 멈추지 않도록, 읽을 수 없으면 빈 내용으로 */
export function parseContent(raw: unknown): SiteContent {
  const r = siteContentSchema.safeParse(raw);
  return r.success ? r.data : emptyContent();
}
