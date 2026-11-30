/**
 * 나라별 대표 여행지 (편집 추천, 참고용)
 *
 * - 이름·소개는 한국어(ko)와 영어(en)만 있으며, 다른 언어는 영어로 표시한다.
 * - months: 일반적으로 날씨가 좋고 여행하기 좋은 달(1~12). 해마다 기후·행사에 따라 달라질 수 있다.
 * - lat/lng: 여행지 대표 좌표 — 거리·예상 비행시간 계산에만 쓴다.
 * - 여행 경보가 넓게 발령된 지역은 넣지 않았다. 출발 전 외교부 해외안전여행 정보를 확인하도록 안내한다.
 * - 여기에 없는 나라는 "정보 준비 중"으로 표시하고 여행지를 임의로 만들지 않는다.
 */
export interface TravelSpot {
  id: string;
  country: string;
  name: { ko: string; en: string };
  blurb: { ko: string; en: string };
  lat: number;
  lng: number;
  months: number[];
}

type Row = [id: string, country: string, ko: string, en: string, koBlurb: string, enBlurb: string, lat: number, lng: number, months: number[]];

const ROWS: Row[] = [
  // 동아시아
  ['jeju', 'KR', '제주도', 'Jeju Island', '한라산과 오름, 해안 올레길을 걷는 화산섬', 'Volcanic island of Hallasan, oreum hills and coastal Olle trails', 33.38, 126.55, [4, 5, 6, 9, 10]],
  ['busan', 'KR', '부산', 'Busan', '해운대·광안리 바다와 감천문화마을, 자갈치 시장', 'Haeundae and Gwangalli beaches, Gamcheon village and Jagalchi market', 35.16, 129.06, [4, 5, 6, 9, 10]],
  ['gyeongju', 'KR', '경주', 'Gyeongju', '불국사·석굴암과 대릉원, 신라 천년 고도', 'Bulguksa, Seokguram and royal tombs of the thousand-year Silla capital', 35.84, 129.21, [4, 5, 10, 11]],
  ['tokyo', 'JP', '도쿄', 'Tokyo', '시부야·아사쿠사부터 근교 하코네까지 볼거리가 많은 대도시', 'From Shibuya and Asakusa to day trips to Hakone', 35.68, 139.69, [3, 4, 5, 10, 11]],
  ['kyoto', 'JP', '교토·오사카', 'Kyoto & Osaka', '교토의 절과 단풍, 오사카의 먹거리를 함께', 'Kyoto temples and autumn leaves with Osaka street food', 35.01, 135.77, [3, 4, 11]],
  ['sapporo', 'JP', '홋카이도 삿포로', 'Sapporo, Hokkaido', '겨울 눈축제와 스키, 여름 후라노 라벤더밭', 'Snow festival and skiing in winter, Furano lavender in summer', 43.06, 141.35, [1, 2, 7, 8]],
  ['okinawa', 'JP', '오키나와', 'Okinawa', '맑은 바다와 츄라우미 수족관이 있는 남쪽 섬', 'Southern islands with clear seas and the Churaumi Aquarium', 26.21, 127.68, [4, 5, 6, 10]],
  ['beijing', 'CN', '베이징', 'Beijing', '만리장성과 자금성, 이화원', 'The Great Wall, Forbidden City and Summer Palace', 39.9, 116.4, [4, 5, 9, 10]],
  ['shanghai', 'CN', '상하이', 'Shanghai', '와이탄 야경과 근교 수향마을', 'The Bund skyline and nearby canal towns', 31.23, 121.47, [3, 4, 5, 10, 11]],
  ['zhangjiajie', 'CN', '장자제', 'Zhangjiajie', '아바타 산으로 알려진 기암 봉우리 국립공원', 'Sandstone pillar peaks of the "Avatar" mountains', 29.12, 110.48, [4, 5, 9, 10]],
  ['taipei', 'TW', '타이베이', 'Taipei', '야시장과 지우펀, 예류 지질공원', 'Night markets, Jiufen and Yehliu Geopark', 25.03, 121.57, [3, 4, 10, 11, 12]],
  ['hualien', 'TW', '화롄 타이루거', 'Taroko, Hualien', '대리석 협곡을 따라 걷는 타이루거 국립공원', 'Marble canyon walks in Taroko National Park', 24.16, 121.62, [3, 4, 10, 11]],
  ['hongkong', 'HK', '홍콩', 'Hong Kong', '빅토리아 하버 야경과 딤섬, 피크 트램', 'Victoria Harbour lights, dim sum and the Peak Tram', 22.29, 114.17, [10, 11, 12, 1, 2, 3]],
  ['macau', 'MO', '마카오', 'Macau', '세나도 광장과 포르투갈풍 구시가지', 'Senado Square and the Portuguese-style old town', 22.2, 113.54, [10, 11, 12, 1, 2, 3]],
  ['terelj', 'MN', '테렐지 국립공원', 'Terelj National Park', '초원 게르 숙박과 승마, 쏟아지는 별', 'Ger stays, horse riding and starry steppe nights', 47.99, 107.45, [6, 7, 8, 9]],
  // 동남아시아
  ['danang', 'VN', '다낭·호이안', 'Da Nang & Hoi An', '미케 해변과 바나힐, 등불이 켜지는 호이안 구시가', 'My Khe beach, Ba Na Hills and lantern-lit Hoi An', 16.05, 108.2, [2, 3, 4, 5, 6, 7, 8]],
  ['halong', 'VN', '하노이·하롱베이', 'Hanoi & Ha Long Bay', '석회암 섬 사이를 크루즈로 도는 하롱베이', 'Cruising among the limestone islands of Ha Long Bay', 20.91, 107.18, [3, 4, 5, 10, 11]],
  ['phuquoc', 'VN', '푸꾸옥', 'Phu Quoc', '건기에 바다가 잔잔한 휴양 섬', 'Resort island with calm seas in the dry season', 10.29, 103.98, [11, 12, 1, 2, 3, 4]],
  ['nhatrang', 'VN', '나트랑', 'Nha Trang', '긴 해변과 섬 투어, 머드 스파', 'Long beaches, island hopping and mud spas', 12.24, 109.19, [1, 2, 3, 4, 5, 6, 7, 8]],
  ['bangkok', 'TH', '방콕', 'Bangkok', '왕궁·왓아룬과 수상시장, 길거리 음식', 'Grand Palace, Wat Arun, floating markets and street food', 13.76, 100.5, [11, 12, 1, 2]],
  ['chiangmai', 'TH', '치앙마이', 'Chiang Mai', '산속 사원과 야시장, 느긋한 북부 도시', 'Mountain temples and night bazaars in the relaxed north', 18.79, 98.98, [11, 12, 1, 2]],
  ['phuket', 'TH', '푸껫', 'Phuket', '피피섬 투어와 해변 리조트', 'Beach resorts and boat trips to the Phi Phi Islands', 7.88, 98.39, [11, 12, 1, 2, 3, 4]],
  ['cebu', 'PH', '세부·보홀', 'Cebu & Bohol', '호핑 투어와 고래상어, 초콜릿 힐', 'Island hopping, whale sharks and the Chocolate Hills', 10.32, 123.89, [12, 1, 2, 3, 4, 5]],
  ['boracay', 'PH', '보라카이', 'Boracay', '하얀 모래의 화이트 비치와 노을', 'White Beach sand and famous sunsets', 11.97, 121.92, [11, 12, 1, 2, 3, 4, 5]],
  ['singapore', 'SG', '싱가포르', 'Singapore', '마리나베이와 가든스 바이 더 베이, 센토사', 'Marina Bay, Gardens by the Bay and Sentosa', 1.28, 103.86, [2, 3, 4, 5, 6, 7, 8]],
  ['kotakinabalu', 'MY', '코타키나발루', 'Kota Kinabalu', '석양 명소와 섬 투어, 키나발루산', 'Sunsets, island trips and Mount Kinabalu', 5.98, 116.07, [3, 4, 5, 6, 7, 8, 9]],
  ['kualalumpur', 'MY', '쿠알라룸푸르', 'Kuala Lumpur', '페트로나스 타워와 바투 동굴', 'Petronas Towers and the Batu Caves', 3.14, 101.69, [5, 6, 7, 12, 1, 2]],
  ['bali', 'ID', '발리', 'Bali', '우붓의 계단식 논과 사원, 서핑 해변', 'Ubud rice terraces, temples and surf beaches', -8.34, 115.09, [4, 5, 6, 7, 8, 9, 10]],
  ['yogyakarta', 'ID', '족자카르타', 'Yogyakarta', '보로부두르와 프람바난 사원', 'Borobudur and Prambanan temples', -7.61, 110.2, [5, 6, 7, 8, 9]],
  ['siemreap', 'KH', '시엠레아프', 'Siem Reap', '앙코르와트 일출과 사원 유적', 'Sunrise at Angkor Wat and the temple ruins', 13.41, 103.87, [11, 12, 1, 2, 3]],
  ['luangprabang', 'LA', '루앙프라방·방비엥', 'Luang Prabang & Vang Vieng', '탁발 행렬과 꽝시 폭포, 방비엥 강 액티비티', 'Morning alms, Kuang Si Falls and river fun in Vang Vieng', 19.89, 102.13, [11, 12, 1, 2]],
  // 남아시아·중앙아시아·중동
  ['agra', 'IN', '아그라·자이푸르', 'Agra & Jaipur', '타지마할과 분홍 도시 자이푸르', 'The Taj Mahal and the Pink City of Jaipur', 27.18, 78.04, [10, 11, 12, 1, 2, 3]],
  ['goa', 'IN', '고아', 'Goa', '포르투갈풍 성당과 해변', 'Portuguese-era churches and beaches', 15.3, 74.12, [11, 12, 1, 2]],
  ['pokhara', 'NP', '포카라', 'Pokhara', '안나푸르나 전망과 페와 호수, 트레킹 출발지', 'Annapurna views, Phewa Lake and trekking trailheads', 28.21, 83.99, [10, 11, 3, 4]],
  ['maldives', 'MV', '몰디브', 'Maldives', '수상 빌라와 산호초 스노클링', 'Overwater villas and coral reef snorkelling', 3.2, 73.22, [12, 1, 2, 3, 4]],
  ['sigiriya', 'LK', '시기리야', 'Sigiriya', '바위 요새와 차밭이 이어지는 내륙', 'The Lion Rock fortress and tea country', 7.96, 80.76, [1, 2, 3, 4, 7, 8]],
  ['samarkand', 'UZ', '사마르칸트', 'Samarkand', '레기스탄 광장과 실크로드 푸른 돔', 'Registan Square and blue Silk Road domes', 39.65, 66.96, [4, 5, 9, 10]],
  ['almaty', 'KZ', '알마티', 'Almaty', '설산 아래 도시와 차린 협곡, 콜사이 호수', 'A city under snowy peaks, Charyn Canyon and Kolsai Lakes', 43.24, 76.95, [5, 6, 9]],
  ['dubai', 'AE', '두바이·아부다비', 'Dubai & Abu Dhabi', '부르즈 할리파와 사막 사파리, 그랜드 모스크', 'Burj Khalifa, desert safaris and the Grand Mosque', 25.2, 55.27, [11, 12, 1, 2, 3]],
  ['istanbul', 'TR', '이스탄불', 'Istanbul', '아야 소피아와 그랜드 바자르, 보스포루스 해협', 'Hagia Sophia, the Grand Bazaar and the Bosphorus', 41.01, 28.98, [4, 5, 9, 10]],
  ['cappadocia', 'TR', '카파도키아', 'Cappadocia', '열기구와 기암 동굴 마을', 'Hot-air balloons over fairy-chimney valleys', 38.64, 34.83, [4, 5, 6, 9, 10]],
  // 유럽
  ['paris', 'FR', '파리', 'Paris', '에펠탑과 루브르, 센강 산책', 'The Eiffel Tower, the Louvre and Seine walks', 48.86, 2.35, [4, 5, 6, 9, 10]],
  ['nice', 'FR', '니스·남프랑스', 'Nice & Provence', '지중해 해변과 프로방스 마을', 'Mediterranean beaches and Provençal villages', 43.7, 7.27, [5, 6, 9]],
  ['montsaintmichel', 'FR', '몽생미셸', 'Mont-Saint-Michel', '바다 위 수도원 섬', 'The abbey island rising from the tidal bay', 48.64, -1.51, [5, 6, 7, 8, 9]],
  ['rome', 'IT', '로마', 'Rome', '콜로세움과 바티칸, 트레비 분수', 'The Colosseum, the Vatican and the Trevi Fountain', 41.9, 12.5, [4, 5, 9, 10]],
  ['florence', 'IT', '피렌체·토스카나', 'Florence & Tuscany', '두오모와 우피치 미술관, 와인 마을', 'The Duomo, the Uffizi and Tuscan wine villages', 43.77, 11.26, [4, 5, 9, 10]],
  ['venice', 'IT', '베네치아', 'Venice', '운하와 곤돌라, 부라노 섬', 'Canals, gondolas and colourful Burano', 45.44, 12.32, [4, 5, 9, 10]],
  ['amalfi', 'IT', '아말피 해안', 'Amalfi Coast', '절벽 위 마을과 포지타노', 'Cliffside villages and Positano', 40.63, 14.6, [5, 6, 9]],
  ['barcelona', 'ES', '바르셀로나', 'Barcelona', '사그라다 파밀리아와 가우디 건축', 'Sagrada Família and Gaudí architecture', 41.39, 2.17, [5, 6, 9, 10]],
  ['seville', 'ES', '세비야·그라나다', 'Seville & Granada', '플라멩코와 알함브라 궁전', 'Flamenco and the Alhambra palace', 37.39, -5.98, [3, 4, 5, 10, 11]],
  ['lisbon', 'PT', '리스본', 'Lisbon', '노란 트램과 언덕 전망대, 신트라', 'Yellow trams, hilltop viewpoints and Sintra', 38.72, -9.14, [4, 5, 6, 9, 10]],
  ['porto', 'PT', '포르투', 'Porto', '도루강과 포트와인 저장고', 'The Douro river and port wine cellars', 41.16, -8.63, [5, 6, 7, 8, 9]],
  ['london', 'GB', '런던', 'London', '대영박물관과 타워브리지, 뮤지컬', 'The British Museum, Tower Bridge and West End shows', 51.51, -0.13, [5, 6, 7, 8, 9]],
  ['edinburgh', 'GB', '에든버러', 'Edinburgh', '에든버러 성과 8월 축제', 'Edinburgh Castle and the August festivals', 55.95, -3.19, [5, 6, 7, 8]],
  ['munich', 'DE', '뮌헨·노이슈반슈타인', 'Munich & Neuschwanstein', '맥주 정원과 동화 같은 성', 'Beer gardens and the fairy-tale castle', 48.14, 11.58, [5, 6, 9]],
  ['berlin', 'DE', '베를린', 'Berlin', '브란덴부르크 문과 박물관 섬', 'The Brandenburg Gate and Museum Island', 52.52, 13.4, [5, 6, 7, 8, 9]],
  ['interlaken', 'CH', '인터라켄·융프라우', 'Interlaken & Jungfrau', '알프스 산악열차와 하이킹', 'Alpine railways and mountain hiking', 46.69, 7.86, [6, 7, 8, 9]],
  ['zermatt', 'CH', '체르마트', 'Zermatt', '마터호른 전망과 겨울 스키', 'Matterhorn views and winter skiing', 46.02, 7.75, [7, 8, 9, 12, 1, 2, 3]],
  ['vienna', 'AT', '빈', 'Vienna', '궁전과 음악회, 겨울 크리스마스 마켓', 'Palaces, concerts and Christmas markets', 48.21, 16.37, [4, 5, 9, 10, 12]],
  ['hallstatt', 'AT', '잘츠부르크·할슈타트', 'Salzburg & Hallstatt', '모차르트의 도시와 호숫가 마을', "Mozart's city and the lakeside village", 47.81, 13.06, [5, 6, 9, 10]],
  ['prague', 'CZ', '프라하', 'Prague', '카를교와 프라하 성, 구시가 광장', 'Charles Bridge, Prague Castle and Old Town Square', 50.08, 14.44, [4, 5, 9, 10, 12]],
  ['budapest', 'HU', '부다페스트', 'Budapest', '도나우강 야경과 온천', 'Danube night views and thermal baths', 47.5, 19.04, [4, 5, 9, 10]],
  ['dubrovnik', 'HR', '두브로브니크·플리트비체', 'Dubrovnik & Plitvice', '성벽 도시와 계단식 호수 국립공원', 'The walled city and terraced lakes of Plitvice', 42.65, 18.09, [5, 6, 9]],
  ['santorini', 'GR', '산토리니·아테네', 'Santorini & Athens', '하얀 마을과 노을, 아크로폴리스', 'White villages, sunsets and the Acropolis', 36.39, 25.46, [5, 6, 9, 10]],
  ['amsterdam', 'NL', '암스테르담', 'Amsterdam', '운하와 미술관, 봄 튤립', 'Canals, museums and spring tulips', 52.37, 4.9, [4, 5, 6, 9]],
  ['krakow', 'PL', '크라쿠프', 'Kraków', '중세 광장과 소금광산', 'Medieval squares and the Wieliczka salt mine', 50.06, 19.94, [5, 6, 9]],
  ['copenhagen', 'DK', '코펜하겐', 'Copenhagen', '뉘하운 운하와 티볼리 공원', 'Nyhavn harbour and Tivoli Gardens', 55.68, 12.57, [5, 6, 7, 8]],
  ['tromso', 'NO', '트롬쇠·피오르', 'Tromsø & the Fjords', '겨울 오로라, 여름 피오르 크루즈', 'Winter northern lights, summer fjord cruises', 69.65, 18.96, [11, 12, 1, 2, 3, 6, 7, 8]],
  ['rovaniemi', 'FI', '로바니에미', 'Rovaniemi', '산타 마을과 오로라, 허스키 썰매', 'Santa Claus Village, auroras and husky rides', 66.5, 25.73, [12, 1, 2, 3]],
  ['reykjavik', 'IS', '아이슬란드 링로드', 'Iceland Ring Road', '폭포와 빙하, 겨울 오로라', 'Waterfalls, glaciers and winter auroras', 64.15, -21.94, [6, 7, 8, 9, 2, 3]],
  ['dublin', 'IE', '더블린', 'Dublin', '펍 음악과 모허 절벽 당일 여행', 'Pub music and day trips to the Cliffs of Moher', 53.35, -6.26, [5, 6, 7, 8, 9]],
  // 아메리카
  ['newyork', 'US', '뉴욕', 'New York', '센트럴파크와 브로드웨이, 박물관', 'Central Park, Broadway and museums', 40.71, -74.01, [4, 5, 6, 9, 10, 12]],
  ['honolulu', 'US', '하와이', 'Hawaii', '와이키키 해변과 화산 국립공원', 'Waikiki Beach and volcano national parks', 21.31, -157.86, [4, 5, 9, 10]],
  ['grandcanyon', 'US', '라스베이거스·그랜드캐니언', 'Las Vegas & Grand Canyon', '협곡 전망과 서부 국립공원 드라이브', 'Canyon rims and western national park road trips', 36.11, -112.11, [4, 5, 9, 10]],
  ['sanfrancisco', 'US', '샌프란시스코', 'San Francisco', '금문교와 요세미티 국립공원', 'The Golden Gate Bridge and Yosemite', 37.77, -122.42, [5, 6, 9, 10]],
  ['guam', 'GU', '괌', 'Guam', '투몬 비치와 가족 휴양', 'Tumon Bay beaches and family resorts', 13.51, 144.8, [12, 1, 2, 3, 4, 5]],
  ['saipan', 'MP', '사이판', 'Saipan', '마나가하 섬과 스노클링', 'Managaha Island and snorkelling', 15.18, 145.75, [12, 1, 2, 3, 4, 5]],
  ['vancouver', 'CA', '밴쿠버·밴프', 'Vancouver & Banff', '스탠리 공원과 로키산맥 호수', 'Stanley Park and Rocky Mountain lakes', 49.28, -123.12, [6, 7, 8, 9]],
  ['quebec', 'CA', '퀘벡시티', 'Québec City', '성곽 구시가와 가을 단풍', 'The walled old town and autumn colours', 46.81, -71.21, [6, 7, 8, 9, 10]],
  ['cancun', 'MX', '칸쿤', 'Cancún', '카리브해 해변과 마야 유적', 'Caribbean beaches and Mayan ruins', 21.16, -86.85, [12, 1, 2, 3, 4]],
  ['machupicchu', 'PE', '마추픽추', 'Machu Picchu', '안데스 산중의 잉카 유적', 'The Inca citadel high in the Andes', -13.16, -72.55, [5, 6, 7, 8, 9]],
  ['iguazu', 'AR', '이과수·파타고니아', 'Iguazú & Patagonia', '거대한 폭포와 빙하 트레킹', 'Giant waterfalls and glacier treks', -25.69, -54.44, [3, 4, 5, 9, 10, 11]],
  ['rio', 'BR', '리우데자네이루', 'Rio de Janeiro', '코르코바도 예수상과 코파카바나 해변', 'Christ the Redeemer and Copacabana Beach', -22.91, -43.17, [5, 6, 7, 8, 9, 10]],
  ['torresdelpaine', 'CL', '토레스 델 파이네', 'Torres del Paine', '파타고니아 화강암 봉우리 트레킹', 'Trekking under Patagonian granite towers', -50.94, -72.98, [11, 12, 1, 2, 3]],
  // 오세아니아·아프리카
  ['sydney', 'AU', '시드니', 'Sydney', '오페라하우스와 블루마운틴', 'The Opera House and the Blue Mountains', -33.87, 151.21, [9, 10, 11, 3, 4, 5]],
  ['melbourne', 'AU', '멜버른', 'Melbourne', '골목 카페와 그레이트 오션 로드', 'Laneway cafés and the Great Ocean Road', -37.81, 144.96, [10, 11, 12, 1, 2, 3, 4]],
  ['cairns', 'AU', '케언스', 'Cairns', '그레이트 배리어 리프 스노클링', 'Snorkelling the Great Barrier Reef', -16.92, 145.77, [6, 7, 8, 9, 10]],
  ['queenstown', 'NZ', '퀸스타운', 'Queenstown', '밀포드 사운드와 액티비티, 겨울 스키', 'Milford Sound, adventure sports and winter skiing', -45.03, 168.66, [12, 1, 2, 3, 7, 8]],
  ['auckland', 'NZ', '오클랜드·로토루아', 'Auckland & Rotorua', '항구 도시와 지열·마오리 문화', 'Harbour city, geothermal parks and Māori culture', -36.85, 174.76, [12, 1, 2, 3]],
  ['nadi', 'FJ', '피지', 'Fiji', '산호섬 리조트와 다이빙', 'Coral island resorts and diving', -17.78, 177.44, [5, 6, 7, 8, 9, 10]],
  ['capetown', 'ZA', '케이프타운', 'Cape Town', '테이블 마운틴과 희망봉, 와인 농장', 'Table Mountain, the Cape of Good Hope and winelands', -33.92, 18.42, [11, 12, 1, 2, 3]],
  ['marrakech', 'MA', '마라케시', 'Marrakech', '메디나 시장과 사하라 사막 투어', 'Medina souks and Sahara desert trips', 31.63, -7.99, [3, 4, 5, 10, 11]],
];

export const TRAVEL_SPOTS: TravelSpot[] = ROWS.map(([id, country, ko, en, koBlurb, enBlurb, lat, lng, months]) => ({
  id, country, name: { ko, en }, blurb: { ko: koBlurb, en: enBlurb }, lat, lng, months,
}));
