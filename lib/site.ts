// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: FACTS.md (업체가 준 것 2026-12-08). 사업자 정보·주소는 받은 것이 없어 싣지 않는다.

export const SITE_URL = process.env.SITE_URL || 'https://excavatorhub.kr'; // 사용자 지정 2026-12-13
export const BRAND = '포크레인';
export const SITE_NAME = `${BRAND} | 충북·충남·경기·인천 굴착기 출장 작업`;
export const REGIONS = '충북·충남·세종·경기·인천';

export const CONTACT = { phone: '1577-4962' };

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다 (data/drip.json: 오픈일·2일·4일·6일, 4묶음 — 누적 25·50·75·100%)
import drip from '../data/drip.json';
const kstToday = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(kstToday) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1));

export const UPDATED = '2026-12-14'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified 가 여기서 나온다)

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
export const kwTitle = (kw: string, sub: string) => {
  const h = sub && `${kw} ${sub}`.length <= 40 ? `${kw} ${sub}` : kw;
  return !h.includes(BRAND) && `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h; // 상호가 검색어와 같아 앞에 이미 있으면 붙이지 않는다(seo-meta: 같은 낱말 두 번 금지)
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만 (도메인 등록 뒤 받기)
export const NAVER_VERIFY = '51399d52ff6e807447882535e7803f32a483dc63';
export const GOOGLE_VERIFY = 'c2JXxHs4ng6in6k-jRECYmESeR5xQcYFz5OFcps6FCI';
