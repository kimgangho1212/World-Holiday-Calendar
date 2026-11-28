# Vercel 배포 가이드

## 1. 최소 배포 (Supabase 없이)

Supabase 없이도 공휴일 조회·검색·달력·비교·계산기·내보내기·다국어는 모두 동작합니다.

1. 이 프로젝트를 GitHub 저장소에 올립니다.
2. [Vercel](https://vercel.com/new) → **Add New → Project** → 저장소 선택.
3. Framework Preset 은 **Next.js** 가 자동 선택됩니다. Build Command `npm run build`, Output 은 기본값.
4. **Environment Variables** 에 최소한 다음을 넣습니다.
   - `NEXT_PUBLIC_SITE_URL` = 실제 배포 주소 (예: `https://whc.example.com`, 끝에 `/` 없이)
5. **Deploy**.

> 첫 배포 뒤 도메인을 연결했다면 `NEXT_PUBLIC_SITE_URL` 을 그 도메인으로 바꾸고 다시 배포하세요. sitemap·canonical·hreflang·ICS 구독 URL 이 이 값을 사용합니다.

## 2. Supabase 연결 (로그인·즐겨찾기 동기화·관리자·제보)

1. [Supabase](https://supabase.com/dashboard) 에서 새 프로젝트 생성 (리전: Northeast Asia (Seoul) 권장).
2. **SQL Editor** 에서 순서대로 실행:
   1. `supabase/migrations/20261128000000_init.sql` — 테이블·인덱스·RLS·트리거
   2. `supabase/seed.generated.sql` — 국가 250개 (관리자 등록·동기화에 필요)
   3. `supabase/seed.sql` — 기본 데이터 출처
   - Supabase CLI 를 쓰는 경우: `supabase link` 후 `supabase db push`, 이어서 시드 SQL 실행.
3. **Project Settings → API** 에서 값 복사 → Vercel 환경변수:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (서버 전용, **절대** `NEXT_PUBLIC_` 접두사 금지)
4. **Authentication → URL Configuration**
   - Site URL: 배포 주소
   - Redirect URLs: `https://<도메인>/auth/callback`, 로컬 개발 시 `http://localhost:3000/auth/callback`
5. (선택) **Authentication → Providers → Google** 활성화 후 Google Cloud OAuth 클라이언트 ID/Secret 입력.
6. 관리자 지정: 사이트에서 한 번 로그인한 뒤 SQL Editor 에서
   ```sql
   update public.profiles set role = 'admin' where user_id = (select id from auth.users where email = '관리자@이메일');
   ```
   일반 사용자는 RLS·컬럼 권한으로 자신의 role 을 바꿀 수 없습니다.

## 3. 자동 동기화 (Vercel Cron)

`vercel.json` 에 매일 18:00 UTC(한국 03:00) 에 `/api/cron/sync` 를 호출하도록 설정되어 있습니다.

- 환경변수 `CRON_SECRET` 에 긴 임의 문자열을 설정하면 Vercel 이 `Authorization: Bearer <CRON_SECRET>` 로 호출합니다.
- `SUPABASE_SERVICE_ROLE_KEY` 가 있어야 동기화 결과를 저장합니다.
- 하루 `SYNC_BATCH_SIZE`(기본 10)개 국가의 올해·내년 데이터만 순환 갱신합니다. 1,000년치를 매일 호출하지 않습니다.
- Vercel Hobby 요금제는 크론이 하루 1회로 제한됩니다(현재 설정과 동일).

## 4. 선택 환경변수

| 변수 | 용도 |
| --- | --- |
| `DATA_GO_KR_SERVICE_KEY` | 한국 공공데이터포털 특일 정보 API (한국 임시공휴일 자동 반영) |
| `NAGER_DATE_ENABLED` 등 | Nager.Date 사용 여부·조회 범위·타임아웃 |
| `NEXT_PUBLIC_KAKAO_JS_KEY` | 카카오톡 공유 버튼 (Kakao Developers 에서 사이트 도메인 등록 필요) |
| `NEXT_PUBLIC_ADSENSE_CLIENT_ID` | 광고 서비스 연결 시. 비어 있으면 광고 영역을 표시하지 않음 |
| `API_RATE_LIMIT_PER_MINUTE` | 공개 JSON API 요청 제한 |

전체 목록과 설명은 `.env.example` 참고.

## 5. 배포 후 확인

- `/` 한국어 홈, `/en` 영어, `/ar` 오른쪽→왼쪽 레이아웃
- `/holidays/kr/2027` 공식 확정 표시, `/holidays/kr/2900` 예상 안내 + `noindex`
- `/sitemap.xml`, `/robots.txt`
- `/api/holidays/kr/2027` JSON, `/api/export/kr/2027?format=ics`
- Supabase 연결 시 `/login` → 메일 링크 로그인 → `/account`, 관리자 계정으로 `/admin`

## 6. 캐시·성능

- 국가·연도 페이지는 최초 요청 때 생성 후 ISR(6시간)로 캐시합니다. 1,000년치 페이지를 미리 만들지 않습니다.
- 관리자가 공휴일을 등록·수정하면 페이지 캐시를 즉시 무효화합니다. 단, 서버리스 인스턴스마다 있는 메모리 캐시는 다른 인스턴스에서 최대 6시간 남을 수 있습니다.
- 서버 인스턴스별 메모리 캐시(6시간)가 추가로 있어, 콜드 스타트 직후 `/today` 처럼 전 세계를 계산하는 페이지는 첫 요청이 수 초 걸릴 수 있습니다.
