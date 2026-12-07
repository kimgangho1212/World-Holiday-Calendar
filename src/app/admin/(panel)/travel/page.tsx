import { TRAVEL_SPOTS } from '@/data/travel';
import { COUNTRIES, countryName } from '@/lib/countries';
import { readSiteContentFresh } from '@/lib/content/store';
import { TravelEditor, type AdminSpot } from '@/components/admin/travel-editor';

export default async function AdminTravelPage() {
  const c = await readSiteContentFresh();
  const hidden = new Set(c.travel.hidden);
  const spots: AdminSpot[] = [
    ...TRAVEL_SPOTS.map((s) => ({ spot: c.travel.edited[s.id] ?? s, isBase: true, edited: !!c.travel.edited[s.id], hidden: hidden.has(s.id) })),
    ...c.travel.added.map((s) => ({ spot: s, isBase: false, edited: false, hidden: hidden.has(s.id) })),
  ];
  const countries = COUNTRIES.map((x) => ({ code: x.code, name: countryName(x, 'ko') })).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  return (
    <>
      <h1 className="text-xl font-bold">추천 여행지</h1>
      <p className="text-sm text-muted-foreground">나라별 페이지와 황금연휴 계산 결과에 나오는 추천 여행지입니다. 좌표(위도·경도)는 비행시간 어림에만 쓰이며, 지도 앱에서 장소를 길게 눌러 확인할 수 있어요.</p>
      <TravelEditor spots={spots} countries={countries} />
    </>
  );
}
