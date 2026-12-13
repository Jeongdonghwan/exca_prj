import type { Metadata } from 'next';
import Link from 'next/link';
import { SVC, SVC_ORDER, EQUIP } from '../../lib/svc';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { BRAND, REGIONS, shareMeta } from '../../lib/site';
import { photo } from '../../lib/photos';
import { Actions, IconArrow, JsonLd, PhotoTop } from '../../components/Common';

const TITLE = `${REGIONS} 포크레인·미니포크레인·철거·터파기·배수로 작업`;
const DESC = `${REGIONS} 포크레인·미니포크레인·철거·터파기·기초공사·배수로공사·관로공사·조경공사 굴착기 출장 작업. 전화 1577-4962`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/service/' },
  ...shareMeta('service', `${BRAND} 작업 종류`, { title: TITLE, description: DESC, url: '/service/' }),
};

export default function ServiceIndex() {
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '작업 안내', path: '/service/' }]),
        itemListJsonLd(SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` }))),
      ]} />
      <PhotoTop photo={photo('p05')} className="page-hero">
        <nav className="crumbs" aria-label="경로"><Link href="/" prefetch={false}>홈</Link><span>/</span><span>작업 안내</span></nav>
        <h1 className="page-title">포크레인·미니포크레인 작업 종류</h1>
        <p className="page-lead">굴착기가 기사와 함께 현장에 가서 하는 일을 여섯 갈래로 나눴습니다. 갈래마다 맞는 장비와 전화 전에 확인할 것을 적었습니다.</p>
      </PhotoTop>
      <section className="sec">
        <div className="wrap">
          <h2 className="area-h">작업 여섯 가지</h2>
          <ol className="jobs">
            {SVC_ORDER.map((k, i) => (
              <li key={k}><Link href={`/service/${k}/`} prefetch={false}>
                <span className="jobs-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="jobs-tx"><b>{SVC[k].name}</b><span>{SVC[k].one}</span><small>{SVC[k].gear}</small></span>
                <IconArrow />
              </Link></li>
            ))}
          </ol>
          <h2 className="area-h">장비 다섯 가지</h2>
          <dl className="info">
            {EQUIP.map((e) => <div key={e.code}><dt>{e.code} · {e.kind}</dt><dd>{e.fit}에 맞습니다. {e.job}.</dd></div>)}
          </dl>
          <Actions />
        </div>
      </section>
    </main>
  );
}
