// 사진 — 업체가 준 현장 사진 12장(2026-12-18, public/img/CREDITS.json: alt·작업 종류 tags). 찍은 곳은 확인 안 됨 — 지역을 붙이지 않는다.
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
