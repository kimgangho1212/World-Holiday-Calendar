# 외부 API 연동 · 공개 API

## 공급자(Provider) 구조

모든 공휴일 데이터는 `src/lib/holidays/providers/*` 의 공급자를 통해 들어오며, `src/lib/holidays/service.ts` 가 우선순위에 따라 병합합니다.

| 우선순위 | 공급자 | 파일 | 대상 | 상태 표시 |
| --- | --- | --- | --- | --- |
| 1 | 정부 공식 확정 일정 + 관리자 등록 | `official.ts`, `manual.ts` | 코드에 반영된 연도(KR 2026·2027, CN 2026·2027) + DB | 공식 확정 |
| 2 | 한국 공공데이터포털 특일 정보 | `korea-public-data.ts` | KR, 작년~내년 | 공식 확정 |
| 3 | Nager.Date | `nager-date.ts` | 지원 국가, 작년 ~ 올해+`NAGER_DATE_MAX_YEARS_AHEAD` | 규칙 기반 예상(미검증) |
| 4 | date-holidays 라이브러리 | `date-holidays-library.ts` | 약 200개국, 1,000년 | 예상 / 변동 가능 / 계산 범위 초과 |
| 5 | 자체 규칙 | `rules.ts` + `src/data/rules/*` | KR, CN 정밀 규칙 | 예상 / 계산 범위 초과 |

- 상위 공급자(1·2)는 **오버레이**: 같은 날짜·공휴일을 덮어쓰고, 새 항목(임시공휴일 등)을 추가합니다.
- 기본(base)은 3→4 순서(규칙이 있는 KR·CN 은 5→4)로 처음 성공한 공급자를 씁니다.
- 외부 API 가 실패하면 직전 성공 응답(메모리) → 라이브러리·규칙 계산 순으로 대체하고, 화면에 안내 문구를 표시합니다.
- 외부 API 데이터는 공식 자료로 자동 분류하지 않습니다.

## 1. Nager.Date
- 문서: https://date.nager.at/Api
- 사용 엔드포인트: `GET /api/v3/AvailableCountries`, `GET /api/v3/PublicHolidays/{year}/{countryCode}`
- 키 불필요. 응답은 Next.js 데이터 캐시에 24시간 보관, 타임아웃 `NAGER_DATE_TIMEOUT_MS`.
- 끄기: `NAGER_DATE_ENABLED=false`
- 자체 호스팅 시 `NAGER_DATE_BASE_URL` 변경 가능 (Nager.Date 는 오픈소스, MIT).

## 2. 한국 공공데이터포털 — 한국천문연구원 특일 정보
- 신청: https://www.data.go.kr/data/15012690/openapi.do (활용 신청 → 승인 → 일반 인증키 발급)
- 환경변수 `DATA_GO_KR_SERVICE_KEY` 에 **Decoding** 키를 넣습니다(코드에서 URL 인코딩).
- 엔드포인트: `getRestDeInfo` (공휴일 정보), `solYear` 단위 조회, 12시간 캐시.
- 반영 범위: 작년~내년. 임시공휴일 등 새 발표가 자동으로 공식 확정으로 덮어써집니다.
- 키가 없으면 이 공급자는 건너뛰고, 코드에 반영된 공식 일정과 규칙 계산을 사용합니다.

## 3. 알림 발송 (미구현)
마이페이지 알림 설정은 DB(`notification_settings`)에 저장만 됩니다. 실제 이메일·푸시 발송 기능은 구현되어 있지 않으며, 화면에도 "발송되지 않음"으로 안내합니다.
연결하려면 발송 서비스(예: Resend, SendGrid)를 선택해 크론 작업에서 `notification_settings` 를 읽어 발송하는 코드를 추가해야 합니다.

## 4. 카카오톡 공유
`NEXT_PUBLIC_KAKAO_JS_KEY` 설정 시 국가 페이지 "카카오톡 공유" 버튼이 Kakao JS SDK(`Share.sendScrap`)를 사용합니다. Kakao Developers 앱의 **플랫폼 → Web** 에 사이트 도메인을 등록해야 합니다. 키가 없으면 버튼이 표시되지 않습니다.

## 5. 광고
현재는 수익화 준비 구조(환경변수 `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, `site_settings.ads`, 관리자 광고 사용 설정)만 있고, 광고 스크립트·광고 영역 컴포넌트는 넣지 않았습니다. 따라서 사이트에 광고가 표시되지 않습니다. 관리자 광고 사용 체크박스는 이 환경변수가 있어야 켤 수 있습니다. 실제 광고를 붙일 때는 광고 서비스 승인 후 `src/lib/site.ts` 의 `ADS_ENABLED` 를 기준으로 광고 컴포넌트를 추가하세요.

---

# 공개 API (이 사이트가 제공)

모든 응답은 JSON 또는 파일이며, IP 당 분당 `API_RATE_LIMIT_PER_MINUTE`(기본 120)회로 제한됩니다(인스턴스 메모리 기준, 다중 인스턴스에서는 대략적인 제한).

### `GET /api/holidays/{country}/{year}`
- `country`: ISO 3166-1 alpha-2 (대소문자 무관), `year`: 올해 ~ +1000년
- 쿼리: `region`(행정구역 코드, 예 `CA`), `lang`, `upcoming=1`(다가오는 휴일 최대 8개)
- 응답: `HolidayYearResult` — `holidays[]`, `unresolved[]`(날짜 미산출), `sources[]`, `hasOfficialData`, `isProjection`, `coverage`, `warnings[]`
- 오류: 404 `unknown_country`, 400 `year_out_of_range`, 429 `rate_limited`

### `GET /api/export/{country}/{year}?format=csv|xlsx|ics|json&lang=ko&region=`
CSV(UTF-8 BOM, 수식 주입 방지), Excel, ICS(종일 일정, `webcal://` 구독 가능), JSON.

### `GET /api/compare/export?c=kr,jp,us&y=2027&m=&lang=ko`
국가 비교 결과 CSV.

### `GET /api/search-index`
국가 검색 색인(11개 언어 국가명·별칭·코드). 클라이언트 검색용, 24시간 캐시.

### `POST /api/reports`
오류 제보 `{ countryCode, date, holidayKey, content }` — Supabase 미연결 시 503 과 함께 "저장 불가"를 반환합니다.

### `GET|POST|DELETE /api/favorites`
로그인 사용자 즐겨찾기 (Supabase 필요).

### `GET /api/cron/sync`
Vercel Cron 전용, `Authorization: Bearer $CRON_SECRET` 필수.
