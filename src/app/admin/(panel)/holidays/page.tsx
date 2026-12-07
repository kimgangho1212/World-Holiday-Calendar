import { COUNTRIES, countryName } from '@/lib/countries';
import { hasHolidayData } from '@/lib/holidays/service';
import { HolidayEditor } from '@/components/admin/holiday-editor';

export default function AdminHolidaysPage() {
  const countries = COUNTRIES.filter((c) => hasHolidayData(c.code))
    .map((c) => ({ code: c.code, name: countryName(c, 'ko') }))
    .sort((a, b) => (a.code === 'KR' ? -1 : b.code === 'KR' ? 1 : a.name.localeCompare(b.name, 'ko')));
  const year = Number(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Seoul', year: 'numeric' }).format(new Date()));
  return (
    <>
      <h1 className="text-xl font-bold">공휴일 관리</h1>
      <p className="text-sm text-muted-foreground">나라와 연도를 고르면 사이트에 보이는 공휴일 목록이 나옵니다. 이름을 고치거나 숨길 수 있고, 정부가 새로 정한 임시공휴일 등을 추가할 수 있습니다.</p>
      <HolidayEditor countries={countries} initialYear={year} />
    </>
  );
}
