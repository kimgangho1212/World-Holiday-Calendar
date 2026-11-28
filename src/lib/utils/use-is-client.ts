import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** 하이드레이션 이후 클라이언트에서만 true (setState-in-effect 없이 mounted 판별) */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
