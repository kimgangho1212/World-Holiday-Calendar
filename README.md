# 세계 공휴일 달력 · World Holiday Calendar (WHC)

> 전 세계 공휴일을 한눈에 · Explore Public Holidays Around the World

전 세계 국가의 공휴일, 대체공휴일, 연휴를 연도별 달력으로 조회·비교하는 웹 서비스입니다.
기본 국가는 대한민국, 기본 언어는 한국어, 기본 연도는 올해이며 **올해부터 1,000년 뒤까지** 조회할 수 있습니다(매년 자동으로 범위 이동).

공식 확정 정보와 규칙 기반 예상 정보를 항상 구분해 표시하며, 데이터가 없거나 계산 범위를 벗어난 공휴일은 날짜를 임의로 만들지 않고 "계산 범위 초과" 또는 "데이터 없음"으로 표시합니다.

## 주요 기능

| 영역 | 내용 |
| --- | --- |
| 홈 | 국가 검색, 대한민국 공휴일(연도 이동 ±1/10/100년·직접 입력·월 선택), 통계 카드, 12개월 달력, 공휴일 표·상세 팝업 |
| 국가 상세 | `/holidays/{국가코드}/{연도}[/{지역}]` — 국가 정보, 달력, 표, 분류(법정·대체·임시·종교·지역·대체근무일), 출처, 미확정 목록 |
| 대륙별 | SVG 세계지도, 대륙별 국가 목록(정렬·필터·오늘 공휴일 표시) |
| 도구 | 국가 비교(2~5개국), 황금연휴 계산기, 영업일 계산기, 오늘 공휴일인 국가, 연간 달력, 즐겨찾기 |
| 내보내기 | CSV(엑셀 호환 BOM), Excel(.xlsx), ICS(구글·애플·아웃룩), 인쇄/PDF, URL 복사, 웹 공유, 카카오톡 공유(키 설정 시) |
| 다국어 | 한국어·English·简体中文·繁體中文·日本語·Français·Deutsch·Español·Tiếng Việt·ไทย·العربية(RTL) |
| 계정(선택) | Supabase 이메일 링크·Google 로그인, 즐겨찾기 동기화, 근무 요일, 휴가 계획, 알림 설정(설정 저장만, 발송 미구현) |
| 관리자(선택) | 대시보드, 임시·대체공휴일·대체근무일 등록, CSV 일괄 등록, 오류 제보 검토, 동기화 실행·로그, 변경 이력, 번역·출처·사이트 설정 |
| SEO | 언어별 hreflang·canonical, JSON-LD, sitemap(올해-1 ~ +3년), 먼 미래 예상 페이지 noindex |

## 기술 스택

Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS 4 · shadcn/ui 스타일 컴포넌트(Radix UI) · Lucide · next-intl 4 · Supabase(Postgres·Auth, 선택) · Vercel · Vitest · Playwright

> Next.js 16 은 `middleware.ts` 대신 `src/proxy.ts` 를 사용합니다.

## 빠른 시작

```bash
npm install
cp .env.example .env.local   # 선택: 값이 없어도 핵심 기능은 동작
npm run dev                  # http://localhost:3000
```

### 명령어

| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` / `npm start` | 프로덕션 빌드 / 실행 |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript 타입 검사 |
| `npm test` | 단위 테스트 (Vitest) |
| `npm run e2e` | E2E 테스트 (Playwright, 먼저 `npm run build`; 최초 1회 `npx playwright install chromium`) |
| `npm run data:countries` | 국가 데이터 재생성 → `src/data/countries.generated.json` |
| `npm run data:map` | 대륙 지도 데이터 재생성 → `src/data/continent-map.json` |
| `npm run db:seed-sql` | Supabase 국가 시드 SQL 재생성 → `supabase/seed.generated.sql` |

## 폴더 구조

```
src/
  app/[locale]/…            페이지 (한국어는 접두사 없음, 그 외 /en, /ja …)
  app/api/…                 공휴일 JSON, 내보내기, 비교 CSV, 제보, 즐겨찾기, 크론 동기화
  components/               UI · 레이아웃 · 달력 · 표 · 도구
  data/
    countries.generated.json  250개 국가·지역 (ISO 3166, 11개 언어 국가명, 주말, 시간대, 행정구역)
    rules/kr.ts, rules/cn.ts  국가별 자체 공휴일 규칙 (계산식·법적 근거·출처)
    official/kr.ts, cn.ts     정부 발표로 확정된 연도별 일정
  lib/
    calendar/               그레고리력·음력(한국/중국)·부활절·이슬람력·히브리력·절기 계산, 지원 범위
    holidays/               공급자(provider) 구조, 규칙 엔진, 통계, 병합 서비스
    tools/                  비교·황금연휴·영업일·오늘 공휴일 계산
  i18n/, proxy.ts           다국어 라우팅
messages/*.json             UI 번역 (11개 언어)
supabase/migrations/        DB 스키마·RLS
supabase/seed*.sql          시드 데이터
tests/unit, tests/e2e       테스트
docs/                       API 연동·관리자·데이터 출처·Vercel 배포 가이드
```

## 데이터 우선순위

1. 정부 공식 발표 (코드에 반영된 확정 일정 `src/data/official`, 관리자가 등록한 공식 데이터)
2. 공식 공공데이터 API (한국 공공데이터포털 특일 정보 — 키 설정 시)
3. 출처가 명확한 공휴일 API (Nager.Date — 가까운 연도만, 미검증 데이터로 표시)
4. 검증된 오픈소스 라이브러리 (date-holidays)
5. 자체 규칙 계산 (한국·중국 정밀 규칙)

자세한 내용: [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) · [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md)

## 데이터 상태

| 상태 | 의미 |
| --- | --- |
| 공식 확정 | 정부·공식 출처로 확인 |
| 규칙 기반 예상 | 현행 규정이 유지된다고 가정한 계산 |
| 변동 가능 | 음력·종교력·월령 관측 등에 따라 바뀔 수 있음 |
| 미확정 | 정부 발표 필요 (예: 임시공휴일, 일부 국가의 연휴 조정) |
| 계산 범위 초과 | 달력 알고리즘 검증 범위 밖 → 날짜를 생성하지 않음 |
| 데이터 없음 | 신뢰할 수 있는 출처·규칙 없음 (공휴일이 없다는 뜻이 아님) |

## 문서

- [docs/VERCEL_DEPLOY.md](docs/VERCEL_DEPLOY.md) — Vercel·Supabase 배포
- [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) — 관리자 사용법
- [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) — 외부 API 연동·공개 API
- [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) — 데이터 출처·라이선스·정확도 한계

## 라이선스 고지

- 국가 데이터: [mledoze/countries](https://github.com/mledoze/countries) (ODbL 1.0), countries-and-timezones (MIT)
- 공휴일 규칙: [date-holidays](https://github.com/commenthol/date-holidays) (ISC, 데이터 CC-BY-SA 4.0)
- 한국 음력: korean-lunar-calendar (MIT, 한국천문연구원 데이터 기반)
- 지도: world-atlas / Natural Earth (퍼블릭 도메인)
- 국기: flag-icons (MIT)
- 글꼴: Pretendard (OFL), Noto Sans (OFL)
