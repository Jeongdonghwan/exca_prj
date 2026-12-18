# 포크레인 사이트 — 프로젝트 규칙

굴착기 출장 작업 업체의 SEO 사이트(Next.js 14 정적 빌드). 개요·검수 기록은 `SITE.md`, 글에 쓸 수 있는 사실은 `FACTS.md`.

## 업체 조건
- 상호 **포크레인**, 전화 **1577-4962 하나만**. 도메인은 `lib/site.ts` 의 `SITE_URL` 한 곳(`data/drip.json` 의 siteUrl 도 같이).
- 영업 지역 충북·충남·경기·인천. 장비가 기사와 함께 현장에 가서 작업한다. **임대·렌탈·대여라는 말은 쓰지 않는다.**
- 장비: 미니포크레인 017·035 / 포크레인 03LC·03W·06W. 일: 토목·기초·철거·배수로·관로·조경.

## 쓰지 않는 것
- 사업자 정보(상호·전화 말고는 없음, 주소 없음), 출발지·차고지, 보유 대수, 부속 장비 보유.
- 가격 숫자, 도착 시간, 24시·당일 같은 영업 표현, 경력·건수·만족도·후기·시공 사례(`/cases` 없음).
- `FACTS.md` 에 없는 업체 사실. 장비 제원은 "약 · 모델마다 다름"을 붙인다.
- 사진은 업체가 준 현장 사진 12장(2026-12-18 교체, 원본 25장 중 선택, EXIF 지움)이고 "현장 사진"으로 표시한다. 찍은 곳은 확인 안 돼 alt·캡션에 지역을 넣지 않는다. 목록 `public/img/CREDITS.json`.

## 구조
- 키워드 4,000개: `keywords/포크레인_키워드.xlsx` → `python -I scripts/build_pages.py` → `data/site-pages.json`(묶음 4개).
- 키워드 페이지 본문은 **`content/pages/<슬러그>.json` 만** 쓴다(조합기 없음). 파일이 없는 페이지는 열리지 않는다(`lib/data.ts` OPEN_PAGES).
- 나눠 열기: `data/drip.json`(오픈일·2일 간격·묶음 4). 전체 점검 빌드는 `OPEN_WAVE=4`.
- 형식 규칙은 스킬 그대로: `programmatic-seo`(composer-patterns §5-1~§5-8), `site-launch`, `seo-meta`, `web-design`.

## 점검 명령
```bash
OPEN_WAVE=4 npx tsx scripts/x_written.ts     # 새로 쓴 글 형식·같은 문장
OPEN_WAVE=4 npx tsx scripts/x_check.ts       # title·description·문단 규칙
OPEN_WAVE=4 python -I scripts/make_og.py     # og 이미지(없는 것만)
OPEN_WAVE=4 BUILD_DATE=2026-12-08 npm run build
rm -rf out/_none out/area/_none out/blog/_none out/qna/_none && python -I scripts/postbuild.py out
cd .. && python C:/Users/jdhwa/.claude/skills/site-launch/scripts/check_all.py poclain_prj
python C:/Users/jdhwa/.claude/skills/web-design/scripts/design_lint.py poclain_prj/out
```
배포는 `bash scripts/deploy.sh https://도메인`(GitHub Actions `.github/workflows/deploy.yml`). 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.

## 건드리지 않는 파일
`FACTS.md`, `keywords/`, `scripts/write_brief.md`, `scripts/write_pages.py`, `scripts/build_keywords.py`, `content/pages/*.json`(글 쓰는 작업이 따로 만든다), `.env`, `.batch_id`.
