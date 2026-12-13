"""키워드 4,000개 → keywords/포크레인_키워드.xlsx (키워드 시트가 첫 시트)

  python -I scripts/build_keywords.py

전화·업체 찾는 검색 위주(사용자 지시 2026-12-08). 임대·렌탈·대여 단어는 넣지 않는다.
지역: 충북·충남·경기·인천 — 행정안전부 행정동별 세대수 2026.09.30 (data/raw/mois_households_20260930.csv)
순서(위에서부터 4,000개):
  1) 시·도/시·군/구/생활권 × 업체 찾는 단어(WORDS_TOP)
  2) 시·군 × 작업 단어(WORDS_WORK) — 그 작업을 맡길 곳을 찾는 검색
  3) 읍·면·동 × 포크레인, 미니포크레인 — 세대 수 많은 곳부터 채워 4,000에 맞춘다
월 검색수는 keywords/_combo.json(네이버 검색광고 키워드도구, 12/08 조회)에 있는 것만 적는다. 10 = "10 미만".
"""
import csv, json, re, sys
from collections import OrderedDict
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
LIMIT = 4000
SIDO = {'충청북도': '충북', '충청남도': '충남', '경기도': '경기', '인천광역시': '인천'}
ZONES = [('동탄', '화성'), ('분당', '성남'), ('판교', '성남'), ('일산', '고양'), ('평촌', '안양'), ('광교', '수원'), ('송도', '인천'),
         ('청라', '인천'), ('영종도', '인천'), ('검단', '인천'), ('오창', '청주'), ('오송', '청주'), ('내포', '홍성'), ('배방', '아산'), ('불당', '천안')]
WORDS_TOP = ['포크레인', '미니포크레인', '굴삭기', '미니굴삭기', '굴착기', '포크레인 업체', '포크레인 출장', '포크레인 작업', '포크레인 비용',
             '미니포크레인 업체', '미니포크레인 출장', '미니포크레인 작업', '미니포크레인 비용', '소형포크레인',
             '017 포크레인', '035 포크레인', '03 포크레인', '06W 포크레인', '철거업체', '철거']
WORDS_WORK = ['건물철거', '주택철거', '터파기', '배수로공사', '관로공사', '토목공사', '기초공사', '조경공사', '석축', '성토']
WORDS_DONG = ['포크레인', '미니포크레인']

vol = {r['keyword']: r['volume'] for r in json.load(open(ROOT / 'keywords/_combo.json', encoding='utf-8'))}
short = lambda s: '경기 광주' if s == '광주시' else re.sub(r'(시|군)$', '', s)

rows = [r for r in csv.DictReader(open(ROOT / 'data/raw/mois_households_20260930.csv', encoding='cp949')) if r['시도명'] in SIDO]
top, sigun, dongs = [], [], OrderedDict()   # (place, level, parent)
for sd in SIDO.values(): top.append((sd, '시·도', ''))
seen = set()
for r in rows:
    sd, sgg = SIDO[r['시도명']], r['시군구명']
    if not sgg: continue
    parts = sgg.split(' ')
    if sd == '인천':
        city = '인천'; gu = sgg if sgg.endswith('구') else ''
        if not gu and sgg not in seen: seen.add(sgg); sigun.append((short(sgg), '시·군', '인천'))
    else:
        city = short(parts[0]); gu = parts[1] if len(parts) > 1 else ''
        if parts[0] not in seen: seen.add(parts[0]); sigun.append((city, '시·군', sd))
    if gu and (city, gu) not in seen: seen.add((city, gu)); top.append((f'{city} {gu}', '구', city))
    d = r['읍면동명']
    if not d: continue
    d = re.sub(r'^(.*?)제?\d+동$', r'\1동', d)
    base = short(sgg) if (sd == '인천' and not gu) else city
    key = f'{base} {d}'
    n = int(r['전체세대수'].replace(',', '') or 0)
    if key in dongs: dongs[key][1] += n
    else: dongs[key] = [(key, '읍·면·동', f'{city} {gu}'.strip() if gu else base), n]
top = top[:4] + sigun + top[4:] + [(z, '생활권', p) for z, p in ZONES]

out, have = [], set()


def add(place, level, parent, word, pri):
    kw = f'{place} {word}'
    if kw.replace(' ', '') in have: return
    have.add(kw.replace(' ', ''))
    out.append(dict(kw=kw, pri=pri, place=place, parent=parent, level=level, word=word.split(' ')[0] if ' ' in word and not word[0].isdigit() else word,
                    mod=word.split(' ', 1)[1] if ' ' in word and not word[0].isdigit() else '', slug=kw.replace(' ', '-'),
                    vol=vol.get(kw.replace(' ', '').lower(), vol.get(kw.replace(' ', ''), ''))))


for w in WORDS_TOP:
    for p, lv, par in top: add(p, lv, par, w, 1)
for w in WORDS_WORK:
    for p, lv, par in sigun: add(p, lv, par, w, 2)
n_top = len(out)
for w in WORDS_DONG:
    for (p, lv, par), n in sorted(dongs.values(), key=lambda x: -x[1]): add(p, lv, par, w, 3)
total = len(out)
out = out[:LIMIT]
assert len({o['slug'] for o in out}) == len(out)
assert not any(re.search('임대|렌탈|대여', o['kw']) for o in out)

wb = Workbook(); ws = wb.active; ws.title = '키워드'
ws.append(['순번', '키워드', '우선순위', '지역(표기)', '상위지역', '지역단위', '단어', '수식어', '월검색수(네이버)', '슬러그'])
for i, o in enumerate(out):
    ws.append([i + 1, o['kw'], o['pri'], o['place'], o['parent'], o['level'], o['word'], o['mod'], o['vol'], o['slug']])
for c in ws[1]: c.font = Font(bold=True)
for i, w in enumerate([7, 30, 9, 18, 14, 10, 16, 8, 16, 32], 1): ws.column_dimensions[get_column_letter(i)].width = w
ws.freeze_panes = 'A2'
wb.save(ROOT / 'keywords/포크레인_키워드.xlsx')

if __name__ == '__main__':
    from collections import Counter
    sys.stdout.reconfigure(encoding='utf-8')
    print('시·도/구/생활권+시·군', len(top), '· 시·군', len(sigun), '· 읍면동', len(dongs))
    print('후보', total, '→ 저장', len(out), '· 시군구급', n_top)
    print('지역단위', Counter(o['level'] for o in out))
    print('검색수 11 이상', sum(1 for o in out if isinstance(o['vol'], int) and o['vol'] >= 11))
    print('앞', [o['kw'] for o in out[:6]], '끝', [o['kw'] for o in out[-4:]])
