// 공통 UI — 이모지 없이 선 아이콘, 각진 버튼. 사진은 public/img 의 업체 현장 사진(목록 CREDITS.json)만 쓴다.
import Link from 'next/link';
import { BRAND, CONTACT, REGIONS, UPDATED, tel } from '../lib/site';
import { SVC, SVC_ORDER } from '../lib/svc';
import { Photo } from '../lib/photos';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\u003c') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;

// 주 행동 하나: 전화(번호를 버튼 글자로). 보조는 밑줄 링크
export const Call = ({ label = '전화 문의' }: { label?: string }) => (
  <a className="btn-call" href={tel}><IconPhone /><span><small>{label}</small><b>{CONTACT.phone}</b></span></a>
);
export const Actions = ({ children }: { children?: React.ReactNode }) => (
  <div className="actions"><Call />{children}</div>
);

// 사진 — 업체가 준 현장 사진(2026-12-18). 찍은 곳은 확인 안 돼 alt 에 지역을 넣지 않는다
export const Shot = ({ p, lazy = true, kw }: { p: Photo; lazy?: boolean; kw?: string }) => (
  <img src={`/img/${p.file}`} alt={`${kw ? `${kw} ` : ''}현장 사진 - ${p.alt}`} width={p.w} height={p.h} loading={lazy ? 'lazy' : undefined} />
);
export const PhotoTop = ({ photo, children, className = '' }: { photo: Photo; children: React.ReactNode; className?: string }) => (
  <section className={`ptop ${className}`}>
    <div className="ptop-bg"><Shot p={photo} lazy={false} /></div>
    <div className="wrap ptop-in">{children}</div>
  </section>
);

// 섹션 머리: 번호 + 제목, 위쪽 선이 그려지며 등장
export const SectionHead = ({ no, title, sub }: { no: string; title: React.ReactNode; sub?: string }) => (
  <header className="sh" data-reveal>
    <span className="sh-no">{no}</span>
    <h2>{title}</h2>
    {sub && <p>{sub}</p>}
  </header>
);

// 로고 표식: 노란 바탕에 굴착기 팔과 버킷
export const LogoMark = () => (
  <svg className="logo-img" width="38" height="38" viewBox="0 0 38 38" role="img" aria-label={`${BRAND} 로고`}>
    <rect width="38" height="38" fill="#ffc20e" />
    <path d="M7 27V12l11-5 10 9-4 3-7-6-4 2v12z" fill="#0c121b" />
    <path d="M22 21h9v4l-5 5h-4z" fill="#0c121b" />
  </svg>
);

// 상단 메뉴(2026-12-18): 서비스 이름·질문형 칸으로. m = 모바일 줄의 짧은 이름. 가리키는 페이지는 실제로 있는 것만.
const q = (slug: string) => `/qna/${slug}/`;
type Nav = { t: string; m: string; h: string; sub?: [string, string][] };
const NAV: Nav[] = [
  { t: '포크레인 작업', m: '작업', h: '/service/', sub: SVC_ORDER.map((k) => [SVC[k].name, `/service/${k}/`] as [string, string]) },
  { t: '장비 고르는 법', m: '장비', h: q('017-035-미니포크레인-차이'), sub: [
    ['017과 035 미니포크레인 차이', q('017-035-미니포크레인-차이')],
    ['03LC와 03W 포크레인 차이', q('03LC-03W-포크레인-차이')],
    ['좁은 대문·골목에 들어가는 장비', q('미니포크레인-좁은-대문-진입')],
    ['부르기 전에 알려 줄 것', q('포크레인-부르기-전-준비')],
  ] },
  { t: '허가·신고 확인', m: '허가', h: q('주택-철거-허가-신고'), sub: [
    ['주택 철거 허가와 신고', q('주택-철거-허가-신고')],
    ['건물 일부만 헐 때 신고', q('건물-일부-철거-신고')],
    ['성토·절토 허가 기준', q('성토-절토-허가-기준')],
    ['땅 파기 전 가스배관 신고', q('굴착-전-가스배관-신고')],
  ] },
  { t: '비용은 왜 다른가요', m: '비용', h: q('포크레인-작업-비용-기준') },
  { t: '작업 지역', m: '지역', h: '/area/' },
  { t: '자주 묻는 질문', m: '질문', h: '/qna/' },
];

export const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <Link href="/" className="logo" aria-label={`${BRAND} 홈`} prefetch={false}>
        <LogoMark />
        <span className="logo-text"><b>{BRAND}</b><small>굴착기 출장 작업</small></span>
      </Link>
      <nav className="nav" aria-label="주 메뉴">
        {NAV.map((n) => !n.sub ? <Link key={n.h} href={n.h} className="hide-m" prefetch={false}>{n.t}</Link> : (
          <div key={n.h} className="nav-dd hide-m">
            <Link href={n.h} prefetch={false}>{n.t}</Link>
            <div className="nav-sub">
              {n.sub.map(([t, h]) => <Link key={h} href={h} prefetch={false}>{t}</Link>)}
            </div>
          </div>
        ))}
        <a href={tel} className="nav-call" aria-label={`전화 ${CONTACT.phone}`}><IconPhone /><span>{CONTACT.phone}</span></a>
      </nav>
    </div>
    <nav className="wrap nav-m" aria-label="모바일 메뉴">
      {NAV.map((n) => <Link key={n.h} href={n.h} prefetch={false}>{n.m}</Link>)}
    </nav>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="wrap foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>미니포크레인 017·035 · 포크레인 03LC·03W·06W<br />토목 · 기초 · 철거 · 배수로·관로 · 조경 공사의 굴착기 출장 작업</p>
      </div>
      <dl className="foot-info">
        <div><dt>전화</dt><dd><a href={tel}>{CONTACT.phone}</a></dd></div>
        <div><dt>지역</dt><dd>{REGIONS}</dd></div>
        <div><dt>메뉴</dt><dd><Link href="/about/" prefetch={false}>소개</Link> · <Link href="/service/" prefetch={false}>작업 안내</Link> · <Link href="/area/" prefetch={false}>작업 지역</Link> · <Link href="/qna/" prefetch={false}>자주 묻는 질문</Link> · <Link href="/blog/" prefetch={false}>글</Link> · <a href="/rss.xml">RSS</a></dd></div>
      </dl>
    </div>
    <div className="wrap foot-bottom">© {new Date().getFullYear()} {BRAND} · 최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></div>
  </footer>
);

// 하단 고정 바 — 전화 버튼 하나
export const StickyBar = () => (
  <div className="sticky-bar"><Call label={`${REGIONS} 출장 작업`} /></div>
);
