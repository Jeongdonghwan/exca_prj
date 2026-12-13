// 사진 — Wikimedia Commons 에서 받은 자유 이용 사진(public/img/CREDITS.json: 원본 주소·저작자·라이선스). 이 업체가 찍은 사진이 아니라 "작업 예시 사진"으로만 쓴다.
import credits from '../public/img/CREDITS.json';

export interface Photo { id: string; file: string; alt: string; tags: string[]; w: number; h: number; title: string; source: string; author: string; license: string; licenseUrl: string; changes: string; og: boolean }
export const PHOTOS = credits as Photo[];
export const photo = (id: string) => PHOTOS.find((x) => x.id === id)!;
export const photosByTag = (tag: string, n = 99) => PHOTOS.filter((x) => x.tags.includes(tag)).slice(0, n);

// 페이지 머리 사진 — 작업 종류(tag)가 맞는 사진 가운데 슬러그 해시로 고른다
export const pickPhoto = (seed: string, tag?: string, skip = 0) => {
  const fit = tag ? photosByTag(tag) : [];
  const pool = fit.length ? fit : photosByTag('top');
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return pool[(h + skip) % pool.length];
};
