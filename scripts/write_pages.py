"""키워드 페이지 글을 Claude API(Sonnet)로 쓴다 → content/pages/<slug>.json

  python -I scripts/write_pages.py pilot 20        # 엑셀에서 고르게 20쪽, 바로 호출(시험·정가)
  python -I scripts/write_pages.py submit [N]      # 아직 없는 쪽을 배치(반값)로 제출 → .batch_id
  python -I scripts/write_pages.py collect         # 끝난 배치 결과 저장 + 점검
  python -I scripts/write_pages.py check           # 저장된 글 점검만

키는 C:/side_Prj/crain_prj/.env 의 api_key 줄만 읽고 출력하지 않는다(환경변수 ANTHROPIC_API_KEY 가 있으면 그것).
"""
import concurrent.futures as cf, json, os, re, sys, time
from pathlib import Path
import anthropic
from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'content' / 'pages'
MODEL, BRAND, PHONE = 'claude-sonnet-5-5', '포크레인', '1577-4962'
PRICE = (2.0, 10.0, 0.10, 2.5)   # $/100만 토큰: 입력, 출력, 캐시 읽기, 캐시 쓰기(1.25배)
ANGLES = ['전화하기 전에 정해 둘 것', '진입로와 대문 폭부터 보는 이유', '판 흙을 어디에 둘지', '장비 크기를 고르는 기준', '비 온 뒤 무른 땅에서의 작업',
          '묻혀 있는 관과 선을 피하는 법', '하루 작업으로 끝내려면 준비할 것', '좁은 자리에서 작업 순서', '이웃집·도로와 붙은 현장', '작업 뒤 땅 고르기와 마무리',
          '사진으로 미리 알려 줄 것', '경사진 땅에서의 작업', '물이 고이는 땅을 다룰 때', '작업 범위를 말로 설명하는 법', '덤프가 같이 필요한 경우', '허가·신고를 먼저 확인할 일',
          '겨울 언 땅과 장마철 일정', '담장·처마·전선이 가까운 자리', '포장된 바닥 위에서 하는 작업', '돌과 콘크리트가 나오는 땅', '깊이와 기울기를 맞추는 일', '농지·밭 현장에서 자주 맡기는 일',
          '주택 마당에서 자주 맡기는 일', '공사 순서에서 굴착기가 들어가는 때', '작업 날 현장에서 주인이 할 일', '큰 장비와 작은 장비를 함께 쓰는 경우', '처음 맡기는 사람이 헷갈리는 말',
          '여러 곳에 물을 때 같은 조건으로 말하는 법', '작업 자리의 차와 짐을 미리 치우는 일', '나무·뿌리·그루터기가 있는 땅', '옹벽·석축 옆을 팔 때', '되메운 뒤 땅이 가라앉는 것을 줄이는 법']
EFFORT = os.environ.get('EFFORT', 'low')
BAN = re.compile(r'임대|렌탈|대여|렌트|24시|당일 ?(출동|방문|도착|가능)|야간|긴급|차고지|출발지|보유 대수|만족도|년 경력|\d[\d,]*\s*(원|만원|만 원)')


def key():
    if os.environ.get('ANTHROPIC_API_KEY'): return os.environ['ANTHROPIC_API_KEY']
    for line in open('C:/side_Prj/crain_prj/.env', encoding='utf-8'):
        m = re.match(r'\s*(?:ANTHROPIC_API_KEY|api_key)\s*=\s*["\']?([^"\'\s]+)', line)
        if m: return m.group(1)
    sys.exit('키 없음')


def pages():
    ws = load_workbook(ROOT / 'keywords/포크레인_키워드.xlsx', read_only=True)['키워드']
    rs = list(ws.iter_rows(values_only=True)); H = rs[0]
    return [dict(zip(H, r)) for r in rs[1:]]


def kind(p):
    lv, place = p['지역단위'], p['지역(표기)']
    if lv == '읍·면·동': return {'읍': '읍', '면': '면'}.get(place[-1], '동')
    return lv


def request(p):
    kw, word = p['키워드'], (p['단어'] + ' ' + (p['수식어'] or '')).strip()
    mx = 40 - len(kw) - 1 - len(f' | {BRAND}')
    user = (f"키워드: {kw}\n슬러그: {p['슬러그']}\n지역 이름: {p['지역(표기)']} (종류: {kind(p)}, 상위 지역: {p['상위지역'] or '없음'})\n"
            f"단어: {word}\nh1sub 글자 수: 공백 포함 {mx - 7}~{mx - 3}자 (넘으면 미달 — 쓰고 나서 한 글자씩 세어 볼 것)\n글의 각도: {ANGLES[(p['순번'] * 7 + len(kw)) % len(ANGLES)]}\n\n"
            f"위 키워드의 글 한 편을 JSON 으로 써 주세요. 꼭 지킬 것: 절은 7개 또는 8개(9개 금지), 절마다 4~5문장으로 채워 전체가 공백 빼고 1,900자 안팎(1,700자 미만은 미달), "
            f"첫 절과 마지막 절 제목에 '{kw}' 를 글자 그대로, 마지막 절 본문에 전화 {PHONE}, FAQ 답은 2문장 이상이고 첫 문장은 14자 이상의 온전한 문장('네, 가능합니다.' 같은 짧은 답 금지). 질문형 절 1~2개의 제목은 반드시 물음표(?)로 끝낸다. 절마다 5문장을 채워 1,700자를 꼭 넘긴다. h1sub 는 각도를 그대로 옮기지 말고 이 글에서만 나올 말로.")
    return dict(model=MODEL, max_tokens=8000, output_config={'effort': EFFORT},
                system=[{'type': 'text', 'text': (ROOT / 'scripts/write_brief.md').read_text(encoding='utf-8'), 'cache_control': {'type': 'ephemeral'}}],
                messages=[{'role': 'user', 'content': user}])


def parse(msg):
    t = ''.join(b.text for b in msg.content if b.type == 'text').strip()
    t = re.sub(r'^```(?:json)?\s*|\s*```$', '', t)
    return json.loads(t[t.index('{'):t.rindex('}') + 1])


sents = lambda t: [x.strip() for x in re.split(r'(?<=[.?!])\s+', t) if len(x.strip()) > 8]


def check(p, d):
    """다뚜러 x_written.ts 와 같은 기준. 미달 목록을 돌려준다."""
    kw, bad = p['키워드'], []
    if len(f"{kw} {d['h1sub']} | {BRAND}") > 40: bad.append('title 40자 초과')
    S = d['sections']
    if not 7 <= len(S) <= 8: bad.append(f'절 {len(S)}개')
    if kw not in S[0]['h'] or kw not in S[-1]['h']: bad.append('첫·끝 절 제목에 키워드 없음')
    if sum(kw in s['h'] for s in S) > 2: bad.append('키워드 h2 2개 초과')
    if not any(s['h'].endswith('?') for s in S): bad.append('질문형 절 없음')
    if len(d['faq']) != 5: bad.append(f"FAQ {len(d['faq'])}개")
    for q in d['faq']:
        if len(sents(q['a'])) < 2 or len(re.split(r'(?<=[.?!])\s+', q['a'])[0]) < 14: bad.append('FAQ 답 짧음')
    for s in S:
        ss = sents(s['p'])
        if not 2 <= len(ss) <= 6: bad.append(f"문단 {len(ss)}문장")
        if re.match('그래서|그래도|그다음|그러면|반대로|다만|이때|또한', ss[0] if ss else ''): bad.append('접속어로 시작')
    allt = ' '.join([d['lead'], d['summary']] + [s['p'] for s in S] + [q['a'] for q in d['faq']])
    n = len(re.sub(r'\s', '', allt))
    if not 1300 <= n <= 2300: bad.append(f'글자 {n}')
    k = ' '.join([d['summary']] + [s['h'] + ' ' + s['p'] for s in S] + [q['q'] + ' ' + q['a'] for q in d['faq']]).count(kw)
    if not 2 <= k <= 20: bad.append(f'키워드 {k}회')
    m = BAN.search(json.dumps(d, ensure_ascii=False))
    if m: bad.append(f'금지어 {m.group(0)}')
    if PHONE not in S[-1]['p']: bad.append('끝 절에 전화 없음')
    return bad, n


def cost(u, batch=False):
    c = (u.input_tokens * PRICE[0] + u.output_tokens * PRICE[1] + (u.cache_read_input_tokens or 0) * PRICE[2] + (u.cache_creation_input_tokens or 0) * PRICE[3]) / 1e6
    return c / 2 if batch else c


def save(p, msg, batch=False):
    try: d = parse(msg)
    except Exception as e: return p['키워드'], [f'JSON 오류 {e}'], 0, msg.usage
    try:
        for s in d['sections'][1:-1]:   # 물음표만 빠진 질문형 제목은 붙여 준다
            if re.search('(나요|까요|ㄹ까|을까|일까|할까|인가요|는가|하나|되나)$', s['h']): s['h'] += '?'
        bad, n = check(p, d)
    except Exception as e: return p['키워드'], [f'형식 오류 {type(e).__name__}'], 0, msg.usage
    OUT.mkdir(parents=True, exist_ok=True)
    if bad:   # 미달은 content/_bad 에 사유와 함께 둔다 → 다시 쓰거나 고친다
        (ROOT / 'content/_bad').mkdir(exist_ok=True); d['_bad'] = bad
        (ROOT / 'content/_bad' / f"{p['슬러그']}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding='utf-8', newline='\n')
        return p['키워드'], bad, n, msg.usage
    (OUT / f"{p['슬러그']}.json").write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding='utf-8', newline='\n')
    return p['키워드'], bad, n, msg.usage


def report(res, batch=False):
    tot = sum(cost(u, batch) for *_, u in res); out = sum(u.output_tokens for *_, u in res); cr = sum(u.cache_read_input_tokens or 0 for *_, u in res)
    for kw, bad, n, u in res: print(f"{'X' if bad else 'O'} {kw} · {n}자 · 출력 {u.output_tokens}토큰" + (' · ' + ', '.join(bad) if bad else ''))
    print(f"\n{len(res)}쪽 · 미달 {sum(1 for r in res if r[1])}쪽 · 평균 출력 {out // max(1, len(res))}토큰 · 캐시 읽기 {cr} · 비용 ${tot:.2f} (쪽당 ${tot / max(1, len(res)):.4f})")


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    cmd = sys.argv[1]; P = pages(); by = {p['슬러그']: p for p in P}
    if cmd == 'check':
        for f in sorted(OUT.glob('*.json')):
            bad, n = check(by[f.stem], json.loads(f.read_text(encoding='utf-8')))
            if bad: print(by[f.stem]['키워드'], n, bad)
        sys.exit()
    client = anthropic.Anthropic(api_key=key())
    todo = [p for p in P if not (OUT / f"{p['슬러그']}.json").exists()]
    if cmd == 'pilot':
        n = int(sys.argv[2]); pick = todo[::max(1, len(todo) // n)][:n]
        first = save(pick[0], client.messages.create(**request(pick[0])))   # 첫 호출로 캐시를 만든 뒤 나머지를 동시에
        with cf.ThreadPoolExecutor(4) as ex:
            res = [first] + list(ex.map(lambda p: save(p, client.messages.create(**request(p))), pick[1:]))
        report(res)
    elif cmd == 'submit':
        todo = todo[:int(sys.argv[2])] if len(sys.argv) > 2 else todo
        b = client.messages.batches.create(requests=[{'custom_id': f"p{p['순번']}", 'params': request(p)} for p in todo])
        (ROOT / '.batch_id').write_text(b.id); print('제출', len(todo), b.id)
    elif cmd == 'collect':
        bid = (ROOT / '.batch_id').read_text().strip(); b = client.messages.batches.retrieve(bid)
        print(b.processing_status, b.request_counts)
        if b.processing_status != 'ended': sys.exit()
        num = {f"p{p['순번']}": p for p in P}
        report([save(num[r.custom_id], r.result.message, True) for r in client.messages.batches.results(bid) if r.result.type == 'succeeded'], True)
