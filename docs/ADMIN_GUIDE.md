# 관리자 가이드

관리자 페이지: `/admin` (Supabase 연결 + `profiles.role = 'admin'` 계정만 접근). 모든 작업은 서버에서 권한을 다시 확인하며, 공휴일 변경은 `holiday_changes` 테이블에 자동 기록됩니다.

관리자 지정 방법은 [VERCEL_DEPLOY.md](VERCEL_DEPLOY.md#2-supabase-연결-로그인즐겨찾기-동기화관리자제보) 참고.

## 1. 대시보드
DB 국가 수, 공휴일 행 수, 공식 확정 행 수, 검토 대기 제보, 마지막 동기화, 인기 검색 국가를 보여줍니다.
`countries` 가 0 이면 `supabase/seed.generated.sql` 을 먼저 실행하세요.

## 2. 공휴일 등록 (임시공휴일 · 대체공휴일 · 대체근무일)
정부가 새로 발표한 날짜를 즉시 반영할 때 사용합니다.

- **유형**: 임시공휴일 / 대체공휴일 / 대체근무일(보충 근무, 예: 중국 调休) / 법정공휴일 / 징검다리 휴일 / 은행·학교 휴일 / 기념일
- **상태**: 공식 확정은 반드시 **공식 출처 URL** 과 함께 등록하세요. 출처 없이 공식으로 표시하지 마세요.
- 등록한 행은 화면에서 해당 국가·연도의 계산 결과 위에 덮어써집니다(같은 날짜·이름은 하나로 합쳐짐).
- 대체근무일은 주말이어도 "근무일"로 표시되고 영업일 계산에 반영됩니다.

## 3. CSV 일괄 등록
UTF-8 CSV (엑셀에서 "CSV UTF-8"로 저장). 첫 줄은 머리글:

```csv
country,date,name_local,name_en,name_ko,holiday_type,status,source_url,note
KR,2027-06-03,임시공휴일,Temporary Holiday,임시공휴일,temporary,official,https://www.korea.kr/...,
CN,2027-01-31,调休上班,Working day,대체근무일,workday,official,https://www.gov.cn/...,
```

- 필수 열: `country`(ISO 2자리), `date`(YYYY-MM-DD), `name_local`, `holiday_type`
- `holiday_type`: `public` `substitute` `temporary` `bridge` `workday` `bank` `school` `optional` `observance`
- `status`: `official` `expected` `variable` `unconfirmed` (기본 official)
- 한 행이라도 형식이 틀리면 **전체를 저장하지 않고** 오류 행 번호를 알려줍니다. 최대 5,000행, 2MB.
- 같은 국가·날짜·이름·유형의 행이 이미 있으면 건너뜁니다.

## 4. 최근 등록 공휴일
상태 변경(예: 예상 → 공식 확정)과 삭제를 할 수 있습니다. 삭제도 변경 이력에 남습니다.

## 5. 오류 제보 관리
사용자가 공휴일 상세 팝업에서 보낸 제보를 확인하고 반영/기각/대기로 표시합니다. 제보 반영 자체(데이터 수정)는 "공휴일 등록"으로 직접 해야 합니다.

## 6. 데이터 동기화
"지금 동기화 실행"은 크론과 같은 작업(Nager.Date, 올해·내년, 배치 단위)을 즉시 실행합니다. `SUPABASE_SERVICE_ROLE_KEY` 가 필요합니다.
가져온 데이터는 **미검증(예상)** 상태로 저장되며, 공식 출처를 확인한 뒤 상태를 공식 확정으로 바꾸세요.

## 7. 변경 이력
공휴일 행의 추가·수정·삭제가 시각·작업자와 함께 기록됩니다(DB 트리거).

## 8. 번역 · 출처
- 번역: 국가명·공휴일명 등의 DB 번역을 저장합니다. 화면 UI 문구는 `messages/*.json` 파일에서 관리합니다.
- 출처: 정부·공공데이터·API 출처 URL 과 라이선스를 기록합니다.

## 9. 사이트 설정 · 광고 영역
사이트명과 광고 영역 사용 여부를 저장합니다. 광고는 `NEXT_PUBLIC_ADSENSE_CLIENT_ID` 가 설정되기 전에는 켤 수 없습니다.

## 10. 계산 규칙 변경 (코드에서 관리)
양력 고정일·음력·대체공휴일 정책 등 **계산 규칙**은 검증을 위해 코드로 관리합니다. 화면에서 편집하지 않습니다.

- 한국: `src/data/rules/kr.ts`, 중국: `src/data/rules/cn.ts`
- 연도별 확정 일정: `src/data/official/kr.ts`, `src/data/official/cn.ts`
- 그 외 국가: date-holidays 라이브러리 규칙
- 규칙을 바꾼 뒤 `npm test` 로 공식 발표 목록과 일치하는지 확인하고 배포하세요 (예: `tests/unit/kr-rules.test.ts`).

### 예: 법 개정으로 새 공휴일이 생긴 경우
1. `src/data/rules/kr.ts` 에 규칙 추가 (`effectiveFrom` 연도, 대체공휴일 정책, 법적 근거·출처 포함)
2. 정부가 해당 연도 월력요항을 발표하면 `src/data/official/kr.ts` 에 확정 목록 추가
3. 테스트에 해당 연도 기대값 추가 → `npm test` → 배포
