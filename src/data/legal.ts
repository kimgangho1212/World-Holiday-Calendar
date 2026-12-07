/**
 * 개인정보처리방침 · 문의 페이지 본문.
 * 한국어(기본)와 영어만 작성하고, 그 밖의 언어는 영어 본문을 보여 준다.
 * 내용을 바꾸면 PRIVACY_EFFECTIVE_DATE 도 함께 바꾼다.
 */
export const PRIVACY_EFFECTIVE_DATE = '2026-12-07';

export type LegalLang = 'ko' | 'en';
export type LegalSection = { title: string; body: string[] };

export function legalLang(locale: string): LegalLang {
  return locale === 'ko' ? 'ko' : 'en';
}

export const PRIVACY: Record<LegalLang, { title: string; intro: string; effective: string; otherLangNote: string; sections: LegalSection[] }> = {
  ko: {
    title: '개인정보처리방침',
    intro:
      'World Holiday Calendar(세계 공휴일 달력, 이하 "사이트")는 「개인정보 보호법」 등 관련 법령을 지키며, 이용자의 개인정보를 어떻게 처리하는지 아래와 같이 알려 드립니다.',
    effective: '시행일',
    otherLangNote: '',
    sections: [
      {
        title: '1. 처리하는 개인정보와 목적',
        body: [
          '사이트는 회원가입 없이 이용할 수 있으며, 공휴일 조회에 개인정보를 요구하지 않습니다.',
          '로그인 기능을 쓰는 경우: 이메일 주소(로그인·즐겨찾기 동기화 목적).',
          '오류 신고를 보내는 경우: 신고 내용, 대상 공휴일, 로그인한 경우 회원 식별자(정보 수정 목적).',
          '자동 수집: 접속 IP 주소, 브라우저 종류, 접속 시각 등 서버 접속 기록(보안·장애 대응 목적).',
        ],
      },
      {
        title: '2. 보유 기간과 파기',
        body: [
          '로그인 정보는 회원 탈퇴 시 바로 파기합니다. 오류 신고는 처리 완료 후 1년 이내에 파기합니다.',
          '서버 접속 기록은 호스팅 업체의 보관 기간이 지나면 자동으로 삭제됩니다.',
          '전자 파일은 복구할 수 없는 방법으로 삭제합니다.',
        ],
      },
      {
        title: '3. 쿠키와 브라우저 저장소',
        body: [
          '사이트는 선택한 언어(NEXT_LOCALE 쿠키, 1년), 화면 테마, 즐겨찾기·최근 검색(브라우저 저장소)을 이용자 기기에 저장합니다. 이 정보는 서버로 보내지 않습니다.',
          '브라우저 설정에서 쿠키 저장을 거부하거나 삭제할 수 있습니다. 거부하면 언어 선택 등 일부 기능이 기억되지 않을 수 있습니다.',
        ],
      },
      {
        title: '4. 광고(Google AdSense)',
        body: [
          '사이트는 무료 운영을 위해 Google AdSense 광고를 게재할 수 있습니다.',
          'Google을 포함한 제3자 광고 사업자는 쿠키를 사용해 이용자가 이 사이트나 다른 사이트를 방문한 기록을 바탕으로 광고를 표시할 수 있습니다.',
          'Google은 광고 쿠키를 사용해 이용자의 이 사이트 및 다른 사이트 방문 정보를 바탕으로 광고를 제공합니다. 맞춤 광고는 Google 광고 설정(https://adssettings.google.com)에서 끌 수 있으며, www.aboutads.info 에서 다른 제3자 사업자의 맞춤 광고 쿠키도 거부할 수 있습니다.',
          'Google이 데이터를 사용하는 방식은 https://policies.google.com/technologies/partner-sites 에서 확인할 수 있습니다.',
          '유럽경제지역(EEA)·영국·스위스 방문자에게는 Google 인증 동의 관리 도구로 광고 쿠키 사용 동의를 먼저 받습니다.',
        ],
      },
      {
        title: '5. 처리 위탁과 국외 이전',
        body: [
          '사이트 운영을 위해 다음 업체에 처리를 맡기며, 데이터가 국외 서버에 저장될 수 있습니다.',
          '호스팅: Vercel Inc.(미국) — 사이트 제공, 접속 기록 처리.',
          '데이터베이스·로그인(사용 시): Supabase Inc.(미국) — 로그인 정보, 즐겨찾기, 오류 신고 저장.',
          '광고: Google LLC(미국) — 광고 게재, 광고 쿠키 처리.',
          '사이트는 위 경우 외에 이용자의 개인정보를 제3자에게 팔거나 제공하지 않습니다.',
        ],
      },
      {
        title: '6. 이용자의 권리',
        body: [
          '이용자는 언제든지 자신의 개인정보 열람, 정정, 삭제, 처리 정지를 요청할 수 있으며, 로그인 정보는 계정 페이지에서 직접 삭제할 수 있습니다.',
          '요청은 "문의하기" 페이지의 연락처로 보내 주시면 지체 없이 처리합니다.',
          '만 14세 미만 아동의 개인정보는 수집하지 않습니다.',
        ],
      },
      {
        title: '7. 안전성 확보 조치',
        body: ['모든 통신은 HTTPS로 암호화하며, 데이터베이스 접근 권한을 최소한으로 제한합니다.'],
      },
      {
        title: '8. 개인정보 보호책임자와 문의',
        body: [
          '개인정보 보호책임자: 사이트 운영자 (연락처는 "문의하기" 페이지 참고).',
          '개인정보 침해 신고·상담: 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118), 개인정보분쟁조정위원회(www.kopico.go.kr, 1833-6972).',
        ],
      },
      {
        title: '9. 방침 변경',
        body: ['이 방침을 바꾸면 시행 7일 전부터 이 페이지에 알립니다.'],
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    intro:
      'World Holiday Calendar (the "Site") explains below how it handles personal information, in line with applicable laws including the Personal Information Protection Act of Korea.',
    effective: 'Effective date',
    otherLangNote: 'This policy is provided in Korean and English. If they differ, the Korean version prevails.',
    sections: [
      {
        title: '1. Information we process and why',
        body: [
          'The Site can be used without an account, and no personal information is needed to look up holidays.',
          'If you sign in: your email address (to sign you in and sync favorites).',
          'If you send an error report: the report text, the holiday concerned and, if signed in, your account ID (to correct the data).',
          'Collected automatically: server access logs such as IP address, browser type and time of access (for security and troubleshooting).',
        ],
      },
      {
        title: '2. Retention and deletion',
        body: [
          'Sign-in data is deleted when you delete your account. Error reports are deleted within one year after they are handled.',
          'Server access logs are deleted automatically when the hosting provider’s retention period ends.',
        ],
      },
      {
        title: '3. Cookies and browser storage',
        body: [
          'The Site stores your chosen language (NEXT_LOCALE cookie, 1 year), display theme, favorites and recent searches (browser storage) on your device. These are not sent to our servers.',
          'You can block or delete cookies in your browser settings; some preferences may then not be remembered.',
        ],
      },
      {
        title: '4. Advertising (Google AdSense)',
        body: [
          'The Site may show Google AdSense ads to keep the service free.',
          'Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this Site or other websites.',
          'Google’s use of advertising cookies enables it and its partners to serve ads based on your visits to this Site and/or other sites on the Internet. You can opt out of personalized advertising in Google Ads Settings (https://adssettings.google.com), and opt out of other vendors’ cookies at www.aboutads.info.',
          'Learn how Google uses data at https://policies.google.com/technologies/partner-sites.',
          'Visitors from the EEA, the UK and Switzerland are asked for consent through a Google-certified consent management platform before advertising cookies are used.',
        ],
      },
      {
        title: '5. Service providers and international transfers',
        body: [
          'We use the following providers, and data may be stored on servers outside your country.',
          'Hosting: Vercel Inc. (USA) — serving the Site, access logs.',
          'Database and sign-in (when enabled): Supabase Inc. (USA) — sign-in data, favorites, error reports.',
          'Advertising: Google LLC (USA) — ad serving and advertising cookies.',
          'We do not sell or otherwise share your personal information with third parties.',
        ],
      },
      {
        title: '6. Your rights',
        body: [
          'You may request access to, correction, deletion or suspension of processing of your personal information at any time. Sign-in data can be deleted directly on the account page.',
          'Send requests via the Contact page and we will handle them without delay.',
          'We do not knowingly collect personal information from children under 14.',
        ],
      },
      {
        title: '7. Security',
        body: ['All traffic is encrypted with HTTPS, and database access is limited to the minimum necessary.'],
      },
      {
        title: '8. Privacy officer and contact',
        body: ['Privacy officer: the Site operator (see the Contact page).'],
      },
      {
        title: '9. Changes',
        body: ['We will announce changes to this policy on this page at least 7 days before they take effect.'],
      },
    ],
  },
};

export const CONTACT: Record<LegalLang, { title: string; intro: string; emailLabel: string; issuesLabel: string; issuesDesc: string; reportLabel: string; reportDesc: string; noEmail: string }> = {
  ko: {
    title: '문의하기',
    intro: '공휴일 정보 오류, 제휴·광고, 개인정보 관련 요청은 아래로 연락해 주세요.',
    emailLabel: '이메일',
    issuesLabel: 'GitHub 이슈',
    issuesDesc: '기능 제안이나 버그는 공개 이슈로 남겨 주셔도 됩니다.',
    reportLabel: '공휴일 오류 신고',
    reportDesc: '나라별 공휴일 페이지에서 각 공휴일의 "오류 신고"를 누르면 바로 알려 주실 수 있습니다.',
    noEmail: '이메일 주소는 준비 중입니다. 그동안 GitHub 이슈로 연락해 주세요.',
  },
  en: {
    title: 'Contact',
    intro: 'For holiday data corrections, partnership or advertising inquiries, and privacy requests, please reach us below.',
    emailLabel: 'Email',
    issuesLabel: 'GitHub Issues',
    issuesDesc: 'Feature ideas and bug reports are welcome as public issues.',
    reportLabel: 'Report a holiday error',
    reportDesc: 'On any country page, use “Report error” next to a holiday to tell us directly.',
    noEmail: 'An email address is coming soon. Please use GitHub Issues in the meantime.',
  },
};

export const ISSUES_URL = 'https://github.com/kimgangho1212/World-Holiday-Calendar/issues';
