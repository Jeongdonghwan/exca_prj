import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SIDO, openCities, cityOf, cityPages, cityPath, cityEncodedPath, citySlug, pagePath, pageEncodedPath } from '../../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../../lib/site';
import { pickPhoto } from '../../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../../components/Common';

export const dynamicParams = false;
export const generateStaticParams = () => { const cs = openCities(); return cs.length ? cs.map((c) => ({ city: citySlug(c) })) : [{ city: '_none' }]; };

const meta = (c: string) => ({
  title: `${c} 포크레인·미니포크레인·굴삭기·철거·터파기·배수로공사 출장 작업`, // 상호가 곧 검색어라 '| 상호'를 붙이지 않는다
  description: `${c} 포크레인·미니포크레인·굴삭기·철거·터파기·배수로 출장 작업. 기사와 장비가 함께 ${c} 현장으로 갑니다. 전화 1577-4962`,
});

export function generateMetadata({ params }: { params: { city: string } }): Metadata {
  const c = cityOf(params.city);
  if (!c) return {};
  const url = cityEncodedPath(c);
  return { ...meta(c), alternates: { canonical: url }, ...shareMeta(`area-${citySlug(c)}`, `${c} 포크레인 작업 - ${BRAND}`, { ...meta(c), url }) };
}

// 지역 허브 — 열린 페이지 전부로 가는 링크(로봇이 3클릭 안에 닿게). 시·도 허브는 그 아래 시·군 허브도 잇는다
export default function CityPage({ params }: { params: { city: string } }) {
  const c = cityOf(params.city);
  if (!c) notFound();
  const pages = cityPages(c);
  const top = pages.filter((p) => p.place === c);
  const groups = new Map<string, typeof pages>();
  for (const p of pages) if (p.place !== c) (groups.get(p.place) || groups.set(p.place, []).get(p.place)!).push(p);
  const sido = pages[0].sido;
  const below = SIDO.includes(c) ? openCities(c).filter((x) => x !== c) : [];
  const url = cityEncodedPath(c);

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 지역', path: '/area/' }, { name: `${c} 포크레인 작업`, path: url }]),
        itemListJsonLd(pages.slice(0, 60).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))),
      ]} />
      <PhotoTop photo={pickPhoto(`area-${c}`)} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><Link href="/area/" prefetch={false}>작업 지역</Link>{sido !== c && <><span>/</span><span>{sido}</span></>}</nav>
        <h1 className="page-title">{c} 포크레인·미니포크레인 출장 작업</h1>
        <p className="page-lead">{c} 현장으로 굴착기가 기사와 함께 갑니다. 아래에서 지역과 작업을 고르면 그 주제로 쓴 글이 나옵니다.</p>
        <Actions />
      </PhotoTop>

      <section className="sec">
        <div className="wrap">
          {top.length > 0 && <div className="area-block">
            <h2 className="area-h">{c} 전체</h2>
            <ul className="area-list">{top.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
          </div>}
          {groups.size > 0 && <div className="area-block">
            <h2 className="area-h">구·생활권·동네별</h2>
            {[...groups.entries()].map(([k, ps]) => (
              <div className="area-sub" key={k}>
                <h3>{k}</h3>
                <ul className="area-list">{ps.map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
              </div>
            ))}
          </div>}
          {below.length > 0 && <div className="area-block">
            <h2 className="area-h">{c} 시·군</h2>
            <ul className="area-list">{below.map((x) => <li key={x}><Link href={cityPath(x)} prefetch={false}>{x}</Link></li>)}</ul>
          </div>}
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <p><Link className="btn-text" href="/service/" prefetch={false}>작업 종류 보기<IconArrow /></Link></p>
        </div>
      </section>
    </main>
  );
}
