// 메인 — 짙은 히어로(사진 오른쪽) · 장비 5종 · 작업 6종 · 전화 전에 준비할 것(주황 띠) · 작업 예시 사진 · 작업 지역 · 자주 묻는 질문
// 사실 근거: FACTS.md. 가격·대수·출발지·도착 시간·후기·사례 없음. 사진은 Wikimedia Commons 자유 이용 사진(작업 예시).
import type { Metadata } from 'next';
import Link from 'next/link';
import { OPEN_PAGES, SIDO, cityPath, openCities, pagePath, pageEncodedPath } from '../lib/data';
import { SVC, SVC_ORDER, EQUIP, PREP } from '../lib/svc';
import { getQnas, qnaPath } from '../lib/qna';
import { BRAND, CONTACT, REGIONS, shareMeta, tel } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { photo } from '../lib/photos';
import { Call, IconArrow, JsonLd, SectionHead, Shot } from './Common';

// title·description: 영업 지역 + 검색되는 말(seo-meta). 상호가 곧 검색어라 '| 상호'를 따로 붙이지 않는다(같은 낱말 두 번 금지)
const HOME_TITLE = `${REGIONS} 포크레인·미니포크레인·굴삭기·철거·터파기 출장`;
const HOME_DESC = `${REGIONS} 포크레인·미니포크레인·굴삭기 출장 작업. 터파기·철거·배수로·관로·조경 현장에 기사와 함께 갑니다. ${CONTACT.phone}`;
export const homeMetadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESC,
  keywords: ['포크레인', '미니포크레인', '굴삭기', '터파기', '철거', '배수로', '관로', '조경', '충북', '충남', '세종', '경기', '인천', '청주', '천안'].join(', '),
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('home', `${BRAND} ${REGIONS} 포크레인·미니포크레인 출장 작업`, { title: HOME_TITLE, description: HOME_DESC, url: '/' }),
};

const FAQ = [
  { q: '포크레인, 굴삭기, 굴착기는 서로 다른 장비인가요?', a: '포크레인, 굴삭기, 굴착기는 같은 장비를 부르는 서로 다른 이름입니다. 현장에서는 크기에 따라 017, 035, 03, 06 처럼 숫자로 나눠 부릅니다. 어떤 이름으로 찾으셨든 할 일과 현장 모습을 말씀해 주시면 됩니다.' },
  { q: '장비만 오나요, 기사도 같이 오나요?', a: '굴착기는 기사와 함께 현장에 가서 작업까지 합니다. 무엇을 어디까지 팔지는 현장에서 주인이나 담당자와 맞춘 뒤 시작합니다.' },
  { q: '어느 지역까지 출장 오나요?', a: `출장 지역은 ${REGIONS}입니다. 현장 주소를 알려 주시면 갈 수 있는 날짜를 통화로 정합니다.` },
  { q: '어떤 장비를 불러야 할지 모르겠습니다.', a: '장비는 진입로 폭과 팔 깊이, 바닥 상태를 듣고 정해 드립니다. 대문이나 골목이 좁으면 017·035 미니포크레인이, 무른 땅이면 궤도식 03LC 가, 포장된 바닥이면 타이어식 03W 가, 물량이 많으면 06W 가 맞습니다.' },
  { q: '비용은 무엇에 따라 달라지나요?', a: '비용은 들어가는 장비 크기와 작업 시간에 따라 달라집니다. 흙을 밖으로 내보내는지, 땅에서 돌이나 콘크리트·물이 나오는지, 장비가 들어가기 쉬운지도 함께 봅니다.' },
  { q: '땅을 파기 전에 주인이 확인할 것이 있나요?', a: '도시가스 배관이 묻힌 지역에서 장비로 땅을 파려면 굴착공사정보지원센터(1644-0001)에 미리 신고해야 합니다. 수도와 전기, 통신 선이 지나는 자리도 아는 만큼 알려 주시면 사고를 줄일 수 있습니다.' },
];

const no2 = (i: number) => String(i + 1).padStart(2, '0');

export function Home() {
  const qnas = getQnas().slice(0, 6);
  const top = OPEN_PAGES.slice(0, 30);

  return (
    <main className="home">
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(top.length ? top.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })) : SVC_ORDER.map((k) => ({ name: SVC[k].name, path: `/service/${encodeURIComponent(k)}/` })))]} />

      <section className="hm-hero">
        <figure className="hm-hero-ph"><Shot p={photo('p03')} lazy={false} /></figure>
        <div className="wrap hm-hero-in">
          <p className="eye">{REGIONS.replace(/·/g, ' · ')}</p>
          <h1><span>포크레인·미니포크레인 출장 작업</span>{' '}<span className="hero-sub">기사와 장비가 함께 현장으로 갑니다</span></h1>
          <p className="hm-lead">터파기와 기초, 철거, 배수로·관로, 조경 공사에 들어가는 굴착기 작업을 맡습니다. 현장 주소와 진입로 폭을 알려 주시면 들어갈 장비를 정합니다.</p>
          <div className="actions"><Call /><Link className="btn-text" href="/service/" prefetch={false}>작업 종류 보기<IconArrow /></Link></div>
          <dl className="hero-specs">
            <div><dt>지역</dt><dd>{REGIONS}</dd></div>
            <div><dt>미니포크레인</dt><dd>017 · 035</dd></div>
            <div><dt>포크레인</dt><dd>03LC · 03W · 06W</dd></div>
          </dl>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no="01" title="현장에 맞춰 고르는 장비 다섯 가지" sub="진입로 폭, 바닥, 물량을 듣고 들어갈 장비를 정합니다." />
          <div className="fleet">
            <ol className="fleet-list">
              {EQUIP.map((e) => (
                <li key={e.code} data-reveal>
                  <b className="fleet-code">{e.code}</b>
                  <div>
                    <h3>{e.kind}</h3>
                    <dl>
                      <div><dt>맞는 자리</dt><dd>{e.fit}</dd></div>
                      <div><dt>하는 일</dt><dd>{e.job}</dd></div>
                    </dl>
                  </div>
                </li>
              ))}
            </ol>
            <figure className="fleet-ph mask" data-reveal><Shot p={photo('p02')} /><figcaption>작업 예시 사진 · 미니 굴착기</figcaption></figure>
          </div>
        </div>
      </section>

      <section className="sec sec-gray">
        <div className="wrap">
          <SectionHead no="02" title="굴착기가 들어가는 작업 여섯 가지" />
          <ol className="jobs">
            {SVC_ORDER.map((k, i) => (
              <li key={k} data-reveal>
                <Link href={`/service/${k}/`} prefetch={false}>
                  <span className="jobs-no">{no2(i)}</span>
                  <span className="jobs-tx"><b>{SVC[k].name}</b><span>{SVC[k].one}</span><small>{SVC[k].gear}</small></span>
                  <IconArrow />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="prep">
        <div className="wrap prep-in">
          <div data-reveal>
            <h2>전화하기 전에 준비할 것</h2>
            <p>아래 여섯 가지를 알면 통화 한 번으로 장비와 날짜가 정해집니다.</p>
            <a className="prep-tel" href={tel}>{CONTACT.phone}</a>
          </div>
          <ol className="prep-list reveal-group">
            {PREP.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ol>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead no="03" title="굴착기 작업 예시 사진" sub="터파기, 관로, 철거 현장에서 굴착기가 하는 일입니다." />
          <div className="mosaic">
            {['p01', 'p06', 'p07', 'p08', 'p04'].map((id) => <figure key={id} className="mask" data-reveal><Shot p={photo(id)} /></figure>)}
          </div>
          <p className="note">작업 예시 사진입니다. <Link href="/about/#credits" prefetch={false}>사진 출처</Link></p>
        </div>
      </section>

      <section className="sec sec-navy">
        <div className="wrap">
          <SectionHead no="04" title={`${REGIONS} 작업 지역`} sub="지역을 누르면 시·군과 동네별 페이지가 나옵니다." />
          <div className="regions">
            {SIDO.map((s) => { const cs = openCities(s); return (
              <div key={s} data-reveal>
                <h3>{cs.includes(s) ? <Link href={cityPath(s)} prefetch={false}>{s}</Link> : s}</h3>
                <ul>{cs.filter((c) => c !== s).map((c) => <li key={c}><Link href={cityPath(c)} prefetch={false}>{c}</Link></li>)}</ul>
              </div>
            ); })}
          </div>
          <p><Link className="btn-text" href="/area/" prefetch={false}>작업 지역 전체<IconArrow /></Link></p>
        </div>
      </section>

      <section className="sec" id="faq">
        <div className="wrap">
          <SectionHead no="05" title="자주 묻는 질문" />
          <div className="faq">
            {FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}
          </div>
          <div className="more-cols" data-reveal>
            {top.length > 0 && <div>
              <h3>지역별 페이지</h3>
              <ul>{top.slice(0, 12).map((p) => <li key={p.slug}><Link href={pagePath(p)} prefetch={false}>{p.kw}</Link></li>)}</ul>
            </div>}
            {qnas.length > 0 && <div>
              <h3>질문별 자세한 답</h3>
              <ul>{qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}</Link></li>)}</ul>
              <Link className="btn-text" href="/qna/" prefetch={false}>질문 전체<IconArrow /></Link>
            </div>}
          </div>
        </div>
      </section>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>현장 주소와 할 일을 알려 주세요</h2>
          <p>진입로 폭과 팔 깊이를 함께 말씀해 주시면 들어갈 장비와 날짜를 통화로 정합니다.</p>
          <div className="actions"><Call /></div>
        </div>
      </section>
    </main>
  );
}
