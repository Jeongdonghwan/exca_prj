import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import { BRAND, CONTACT, REGIONS, UPDATED, shareMeta, tel } from '../../lib/site';
import { SVC, SVC_ORDER, EQUIP } from '../../lib/svc';
import { photo } from '../../lib/photos';
import { Actions, JsonLd, PhotoTop } from '../../components/Common';

const TITLE = `${BRAND} 소개 | ${REGIONS} 미니포크레인·굴삭기 출장`;
const DESC = `${BRAND}은 ${REGIONS}에서 미니포크레인 017·035, 포크레인 03LC·03W·06W 로 출장 작업을 합니다. ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/about/' },
  ...shareMeta('home', `${BRAND} 소개`, { title: TITLE, description: DESC, url: '/about/' }),
};

// 근거: FACTS.md (업체가 준 상호·전화·영업 지역·장비·하는 일)
export default function About() {
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }])} />
      <PhotoTop photo={photo('p04')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>소개</span></nav>
        <h1 className="page-title">{BRAND} 소개</h1>
        <p className="page-lead">{REGIONS} 현장으로 굴착기가 기사와 함께 가서 작업합니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap prose">
          <h2>하는 일</h2>
          <p className="prose-p">토목, 기초, 철거, 배수로·관로, 조경 공사에 들어가는 굴착기 작업을 맡습니다. 장비가 기사와 함께 현장으로 출장 가서 파고, 헐고, 고르는 일까지 합니다.</p>
          <ul className="about-list">
            {SVC_ORDER.map((k) => <li key={k}><Link href={`/service/${k}/`} prefetch={false}>{SVC[k].name}</Link> — {SVC[k].one}</li>)}
          </ul>
          <h2>장비</h2>
          <dl className="info">
            {EQUIP.map((e) => <div key={e.code}><dt>{e.code} · {e.kind}</dt><dd>{e.fit}에 맞습니다. {e.job}.</dd></div>)}
          </dl>
          <h2>지역과 연락처</h2>
          <dl className="info">
            <div><dt>상호</dt><dd>{BRAND}</dd></div>
            <div><dt>전화</dt><dd><a href={tel}>{CONTACT.phone}</a></dd></div>
            <div><dt>작업 지역</dt><dd>{REGIONS} · <Link href="/area/" prefetch={false}>시·군별 보기</Link></dd></div>
          </dl>
          <h2>이 사이트의 글과 사진</h2>
          <p className="prose-p">허가·신고 기준은 건축물관리법과 국토계획법 시행령, 굴착 전 가스 배관 확인은 굴착공사정보지원센터 안내를 바탕으로 적었습니다. 기준은 시·군 조례에 따라 달라질 수 있어 관할 시·군·구청 확인이 먼저입니다. 사진은 업체가 보내 준 현장 사진입니다.</p>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
