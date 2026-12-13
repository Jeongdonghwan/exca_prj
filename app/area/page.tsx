import type { Metadata } from 'next';
import Link from 'next/link';
import { OPEN_PAGES, SIDO, openCities, cityPath, cityEncodedPath } from '../../lib/data';
import { SVC, SVC_ORDER } from '../../lib/svc';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, REGIONS, UPDATED, shareMeta } from '../../lib/site';
import { photo } from '../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../components/Common';

const TITLE = `${REGIONS} 포크레인·미니포크레인·굴삭기·철거 작업 지역`;
const DESC = `${REGIONS} 시·군별 포크레인·미니포크레인·굴삭기·철거·터파기 출장 작업 지역. 기사와 장비가 함께 갑니다. 전화 1577-4962`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/area/' },
  ...shareMeta('area', `${BRAND} 작업 지역`, { title: TITLE, description: DESC, url: '/area/' }),
};

export default function AreaIndex() {
  const cities = openCities();
  const list = cities.map((c) => ({ name: `${c} 포크레인 작업 지역`, path: cityEncodedPath(c) }));
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 지역', path: '/area/' }]),
        itemListJsonLd(list.length ? list : SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={photo('p05')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>작업 지역</span></nav>
        <h1 className="page-title">{REGIONS} 작업 지역</h1>
        <p className="page-lead">굴착기가 기사와 함께 출장 가는 지역입니다. 시·군을 고르면 구·생활권·동네별 페이지가 나옵니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          {SIDO.map((s) => {
            const cs = openCities(s);
            return (
              <div className="area-block" key={s}>
                <h2 className="area-h">{cs.includes(s) ? <Link href={cityPath(s)} prefetch={false}>{s}<IconArrow /></Link> : s}</h2>
                <ul className="area-list">
                  {cs.filter((c) => c !== s).map((c) => <li key={c}><Link href={cityPath(c)} prefetch={false}>{c} <small>{OPEN_PAGES.filter((p) => p.city === c).length}쪽</small></Link></li>)}
                </ul>
              </div>
            );
          })}
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          <Actions><Link className="btn-text" href="/service/" prefetch={false}>작업 종류 보기<IconArrow /></Link></Actions>
        </div>
      </section>
    </main>
  );
}
