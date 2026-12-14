import fs from 'fs';
import path from 'path';
// 데이터 로더 — data/site-pages.json(키워드 페이지 4,000 · scripts/build_pages.py). 빌드 전용.
import pagesData from '../data/site-pages.json';
import { OPEN_WAVE } from './site';

export interface Page {
  n: number; no: number; kw: string; slug: string; label: string; place: string; city: string;
  word: string; service: string; mod: string; unit: string; prio: number; wave: number; parent: string; sido: string;
  mode?: string;   // 'compose' = 조합기 글(lib/combo.ts, 세종 시험 묶음). 없으면 새로 쓴 글(content/pages)
}

export const ALL_PAGES = pagesData.pages as Page[];
export const SIDO = pagesData.sido as string[];
const CITIES = pagesData.cities as Record<string, string[]>;
// 새로 쓴 글(content/pages/<slug>.json)이 있는 쪽만 연다 — 어느 묶음이든 글 없이는 열지 않는다(composer-patterns §5-7)
const written = new Set(fs.existsSync(path.join(process.cwd(), 'content', 'pages')) ? fs.readdirSync(path.join(process.cwd(), 'content', 'pages')).map((f) => f.normalize('NFC')) : []);
export const OPEN_PAGES = ALL_PAGES.filter((p) => p.wave <= OPEN_WAVE && (p.mode === 'compose' || written.has(`${p.slug}.json`)));

export const pagePath = (p: Page) => `/${p.slug}/`;
export const pageEncodedPath = (p: Page) => `/${encodeURIComponent(p.slug)}/`;
export const citySlug = (city: string) => city.replace(/ /g, '-');   // '경기 광주' → '경기-광주'
export const cityPath = (city: string) => `/area/${citySlug(city)}/`;
export const cityEncodedPath = (city: string) => `/area/${encodeURIComponent(citySlug(city))}/`;

const bySlug = new Map(OPEN_PAGES.map((p) => [p.slug, p]));
export function getPage(slug: string): Page | undefined {
  let key = slug;
  try { key = decodeURIComponent(slug); } catch {}
  return bySlug.get(key);
}

// 지역 허브: 시·도(충북…)와 시·군. 열린 페이지가 있는 곳만
const openCity = new Set(OPEN_PAGES.map((p) => p.city));
export const openCities = (sido?: string) => (sido ? CITIES[sido] : SIDO.flatMap((s) => CITIES[s])).filter((c) => openCity.has(c));
export const cityOf = (slug: string) => { let k = slug; try { k = decodeURIComponent(slug); } catch {} return openCities().find((c) => citySlug(c) === k); };
export const cityPages = (city: string) => OPEN_PAGES.filter((p) => p.city === city);

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
export const seedOf = (s: string) => hash(`poclain::${s}`);
export const rotate = <T,>(arr: T[], seed: string, salt = ''): T[] => {
  if (!arr.length) return arr;
  const k = seedOf(`${seed}::${salt}`) % arr.length;
  return [...arr.slice(k), ...arr.slice(0, k)];
};

// 관련 페이지 — 열린 페이지만. 같은 곳 다른 단어 / 이웃(같은 상위 지역·같은 단위) 같은 단어 / 상위 지역·다른 시·군 같은 단어
const byPlace = new Map<string, Page[]>();
const byWord = new Map<string, Page[]>();
for (const x of OPEN_PAGES) {
  (byPlace.get(x.place) || byPlace.set(x.place, []).get(x.place)!).push(x);
  (byWord.get(x.word + '|' + x.mod) || byWord.set(x.word + '|' + x.mod, []).get(x.word + '|' + x.mod)!).push(x);
}
export function related(p: Page) {
  const sameWord = (byWord.get(p.word + '|' + p.mod) || []).filter((x) => x.slug !== p.slug);
  const samePlace = rotate((byPlace.get(p.place) || []).filter((x) => x.slug !== p.slug), p.slug, 'sp').slice(0, 6);
  const sameCity = rotate(sameWord.filter((x) => x.unit === p.unit && x.parent === p.parent), p.slug, 'rel').slice(0, 6);
  const ups: Page[] = [];
  const push = (u?: Page) => { if (u && !ups.includes(u) && !sameCity.includes(u)) ups.push(u); };
  for (const k of [p.parent, p.city, p.sido]) push(sameWord.find((x) => x.place === k));
  rotate(sameWord.filter((x) => x.parent === p.place), p.slug, 'down').slice(0, 3).forEach(push);
  rotate(sameWord.filter((x) => x.unit === '시·군'), p.slug, 'city').slice(0, 4).forEach(push);
  return { samePlace, sameCity, otherCities: ups.slice(0, 5) };
}
