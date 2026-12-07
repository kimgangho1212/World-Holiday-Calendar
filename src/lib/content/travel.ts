import 'server-only';
import { TRAVEL_SPOTS, type TravelSpot } from '@/data/travel';
import { getSiteContent } from './store';
import { applyTravelEdits } from './apply';

/** 관리자 수정이 반영된 여행지 목록 */
export async function getTravelSpots(): Promise<TravelSpot[]> {
  return applyTravelEdits(TRAVEL_SPOTS, await getSiteContent());
}
