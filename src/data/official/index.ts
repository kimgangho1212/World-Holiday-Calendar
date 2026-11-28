import { CN_OFFICIAL } from './cn';
import { KR_OFFICIAL } from './kr';
import type { OfficialYear } from './types';

export const OFFICIAL_DATA: OfficialYear[] = [...KR_OFFICIAL, ...CN_OFFICIAL];

export function getOfficialYear(countryCode: string, year: number): OfficialYear | undefined {
  return OFFICIAL_DATA.find((o) => o.countryCode === countryCode && o.year === year);
}
