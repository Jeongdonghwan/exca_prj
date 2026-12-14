"""keywords/포크레인_키워드.xlsx(첫 시트 4,000행 전부) → data/site-pages.json
  python -I scripts/build_pages.py
엑셀 순서 = 우선순위 순서라 그대로 쓴다. 오픈 묶음(wave): 4등분(누적 25→50→75→100%, post-launch 규칙: 오픈일·2일·4일·6일).
service = 단어를 작업 종류로 묶은 것(lib/svc.ts SVC 키 = /service/<키>/). city = 지역 허브(/area/<city>/) 단위: 시·도와 시·군.
"""
import json, sys
from collections import Counter
from pathlib import Path
from openpyxl import load_workbook

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SERVICE = {
    '포크레인': '포크레인', '굴삭기': '포크레인', '굴착기': '포크레인', '소형포크레인': '포크레인', '03 포크레인': '포크레인', '06W 포크레인': '포크레인',
    '미니포크레인': '미니포크레인', '미니굴삭기': '미니포크레인', '017 포크레인': '미니포크레인', '035 포크레인': '미니포크레인',
    '철거': '철거', '철거업체': '철거', '건물철거': '철거', '주택철거': '철거',
    '터파기': '토목·기초', '기초공사': '토목·기초', '토목공사': '토목·기초', '성토': '토목·기초',
    '배수로공사': '배수로·관로', '관로공사': '배수로·관로',
    '조경공사': '조경', '석축': '조경',
}
SIDO = ['충북', '충남', '경기', '인천']
rows = list(load_workbook(ROOT / 'keywords/포크레인_키워드.xlsx', read_only=True).worksheets[0].iter_rows(min_row=2, values_only=True))
N = len(rows)
sido_of = {s: s for s in SIDO}
sido_of.update({r[3]: r[4] for r in rows if r[5] == '시·군'})   # 시·군 → 시·도 (강화·옹진 → 인천)

pages, seen = [], set()
for i, (no, kw, prio, place, parent, unit, word, mod, _vol, slug) in enumerate(rows, 1):
    assert slug not in seen and word in SERVICE, (kw, slug)
    seen.add(slug)
    parent = parent or ''
    city = place if unit in ('시·도', '시·군') else parent if parent in sido_of else parent.rsplit(' ', 1)[0]
    assert city in sido_of, (kw, city)
    pages.append(dict(n=i, no=no, kw=kw, slug=slug, label=place, place=place, city=city, word=word, service=SERVICE[word], mod=mod or '', unit=unit, prio=prio,
                      wave=(i - 1) * 4 // N + 1, parent=parent, sido=sido_of[city]))
cities = {s: [s] + [c for c in dict.fromkeys(p['city'] for p in pages) if sido_of[c] == s and c != s] for s in SIDO}

# 세종 시험 묶음 — 조합기 글(mode='compose', lib/combo.ts). 글 파일 없이 열린다(사용자 지시 2026-12-14). 세종 + 읍·면 10곳 × 단어 30개
SJ = ['세종'] + ['세종 ' + x for x in ['조치원읍', '연기면', '연동면', '부강면', '금남면', '장군면', '연서면', '전의면', '전동면', '소정면']]
SJ_WORDS = ['포크레인', '미니포크레인', '굴삭기', '미니굴삭기', '굴착기', '포크레인 업체', '포크레인 출장', '포크레인 작업', '포크레인 비용',
            '미니포크레인 업체', '미니포크레인 출장', '미니포크레인 작업', '미니포크레인 비용', '소형포크레인', '017 포크레인', '035 포크레인',
            '03 포크레인', '06W 포크레인', '철거업체', '철거', '건물철거', '주택철거', '터파기', '배수로공사', '관로공사', '토목공사', '기초공사',
            '조경공사', '석축', '성토']
for place in SJ:
    for w in SJ_WORDS:
        word, mod = (w, '') if ' ' not in w or w[0].isdigit() else w.split(' ', 1)
        kw = f'{place} {w}'; slug = kw.replace(' ', '-')
        assert slug not in seen; seen.add(slug)
        n = len(pages) + 1
        pages.append(dict(n=n, no=n, kw=kw, slug=slug, label=place, place=place, city='세종', word=word, service=SERVICE[word], mod=mod,
                          unit='시·도' if place == '세종' else '읍·면·동', prio=4, wave=1, parent='' if place == '세종' else '세종', sido='세종', mode='compose'))
SIDO.insert(2, '세종'); cities['세종'] = ['세종']
json.dump({'pages': pages, 'sido': SIDO, 'cities': cities}, open(ROOT / 'data/site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('페이지', len(pages), '묶음', dict(Counter(p['wave'] for p in pages)), '단위', dict(Counter(p['unit'] for p in pages)))
print('분류', dict(Counter(p['service'] for p in pages)), '수식어', dict(Counter(p['mod'] for p in pages)))
print('가장 긴 키워드', max(pages, key=lambda p: len(p['kw']))['kw'], '| 지역 허브 수', sum(len(v) for v in cities.values()), {k: len(v) for k, v in cities.items()})
