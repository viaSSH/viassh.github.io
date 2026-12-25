# 직업 게임

- `index.html`(한국어)과 `en/index.html`(영어): "내 직업 맞히고 전설까지 키우기" / "Guess My Job & Raise It to Legend". 두 페이지가 `grow/`를 같이 씁니다. 게임의 원본은 비공개 저장소 `viaSSH/job-guess`이고, `grow/`는 사본입니다. 설명은 `grow/README.md`
- 이 폴더의 `app.js`, `styles.css`, `data/`, `locales/`: 예전 게임 "1년 버티기". 지금은 어느 페이지도 쓰지 않습니다. 되돌릴 때를 위해 남겨 두었습니다. 아래 설명은 이 예전 게임 이야기입니다.

## 내 직업 맞히고 1년 버티기 (JobGuess Survival)

빌드 없는 정적 게임입니다. 규칙은 `data/`, 사람이 읽는 글은 전부 `locales/{ko,en}/`에 있습니다.

```
index.html            한국어 주소 (/games/job-survival/)
en/index.html         영어 주소 (/games/job-survival/en/), 공유 미리보기와 검색용
app.js  styles.css
data/jobs.json        직업 순서, 색, 얼굴 부품, 전용 엔딩 조건
data/quiz.json        선택지별 직업 점수
data/endings.json     공용 엔딩 조건 (위에서부터 처음 맞는 것)
data/events/*.json    사건별 스탯 변화
locales/{언어}/       ui, jobs, quiz, endings, events/*
og-ko.png  og-en.png  공유 이미지 1200x630
```

로컬에서 보려면 저장소 맨 위에서 `python3 -m http.server`를 켜고 `http://localhost:8000/games/job-survival/`을 엽니다. 파일을 직접 열면 JSON을 못 읽습니다.

## 새 직업 추가하기

`app.js`는 고치지 않아도 됩니다. 예시는 `teacher`입니다.

1. `data/jobs.json`에 항목을 추가합니다. `id`가 곧 파일 이름입니다.
   - `color`는 흰 글씨가 올라가므로 진한 색으로 합니다.
   - `avatar.hair`: short, bob, bun, comb, part, messy, beanie, beret, hood
   - `avatar.top`: hoodie, tee, shirt, turtleneck, jacket, suit, cardigan, cleansuit, pajama
   - `avatar.extras`: glasses, headphones, headset, sticky, earring, phone, lanyard, pencil, mask, wafer, sleepmask, mug
   - `endings`: 전용 엔딩 1~2개. `when`에 `alive`(필수), `flag`, `zero`, `min`, `max`를 씁니다.
2. `data/events/teacher.json`에 사건을 10개 이상 넣습니다. 8장까지 뽑히므로 많을수록 덜 겹칩니다.
   - `months`: 나올 수 있는 달. 없으면 아무 달.
   - `choices[].effects`: mental, reputation, performance, money (보통 -18 ~ +18)
   - `choices[].flag`: 엔딩 조건의 `flag`와 같은 이름
3. `locales/ko`와 `locales/en` 양쪽의 `jobs.json`에 글을 넣고, `events/teacher.json`을 만듭니다. 사건 `id`와 선택지 개수와 순서가 규칙 파일과 같아야 합니다.
4. `data/quiz.json`의 어울리는 선택지에 `"teacher": 3`처럼 점수를 넣습니다. 최고 점수가 여럿이면 `tell` 문장으로 한 번 더 묻습니다.
5. 두 `index.html`의 소개 문단과 직업 수를 고칩니다. 같은 문장이 `ui.json`의 `about3`, `pageDesc`에도 있습니다.

공용 사건이 어울리지 않는 직업은 `data/events/common.json`의 해당 사건 `exclude`에 직업 `id`를 넣습니다.

## 오늘의 직장 운세

플레이하는 기기의 날짜(YYYY-MM-DD)를 시드로 직업, 사건 순서, 운세 문구가 정해집니다. 서버가 없으므로 친구 점수는 공유 링크(`?d=날짜&s=점수`)로 비교하고, 이 값은 검증되지 않습니다. 직업이나 사건을 추가하거나 순서를 바꾸면 그날부터 문제가 달라지므로, 자정 무렵에 배포하는 편이 좋습니다.

점수 = 버틴 달 × 50 + 남은 스탯 합 (최대 1,000)

## GA4 이벤트

| 이벤트 | 주요 값 |
| --- | --- |
| `quiz_complete` | job_id, second_job_id |
| `game_start` | job_id, source, mode (free, daily) |
| `game_end` | job_id, ending_id, months, survived, score, mode |
| `share_click` | method (image, copy_line, copy, web_share), location |
| `language_change` | to |

모든 이벤트에 `language_ui`가 함께 붙습니다.
