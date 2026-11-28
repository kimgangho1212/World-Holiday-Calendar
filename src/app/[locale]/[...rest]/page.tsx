import { notFound } from 'next/navigation';

/** 정의되지 않은 경로 → 언어별 404 페이지 */
export default function CatchAll() {
  notFound();
}
