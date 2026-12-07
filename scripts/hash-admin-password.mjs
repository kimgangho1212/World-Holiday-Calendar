// 관리자 비밀번호 해시 만들기: node scripts/hash-admin-password.mjs '새비밀번호'
// 출력된 값을 Vercel 환경변수 ADMIN_PASSWORD_HASH 에 넣고 재배포하세요.
// (관리자 화면 '계정'에서 바꾼 적이 있다면 그 값이 우선합니다.)
import { randomBytes, scryptSync } from 'node:crypto';

const pw = process.argv[2];
if (!pw || pw.length < 10) {
  console.error("10자 이상 비밀번호를 넣어 주세요: node scripts/hash-admin-password.mjs '비밀번호'");
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(pw, salt, 32, { N: 16384, r: 8, p: 1 });
console.log(`ADMIN_PASSWORD_HASH=scrypt$16384$8$1$${salt.toString('base64url')}$${hash.toString('base64url')}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(32).toString('base64url')}  # 처음 설정할 때만`);
