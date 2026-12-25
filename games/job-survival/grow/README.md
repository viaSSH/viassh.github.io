# 내 직업 맞히고 전설까지 키우기

페이지는 한 칸 위의 `index.html`입니다. 파일을 고치면 `index.html`의 `?v=` 숫자를 올려 주세요.

- `jobs.js` 직업별의 글과 모습, `questions.js` 질문과 직업별 답, `guess.js` 추측 계산
- `lines.js` 버틸 때 나오는 문구(직업별 문구와 유행 문구 `TREND`), `ranks.js` 직업별 직급, `gold.js` 황금 카드·캐릭터 한마디·숨은 것·칭호, `cheers.js` 승진 화면의 한마디(직업마다 6개), `scenes.js` 분야별 일터 그림과 직급별 벽·장식·의자·상징(`WALL`, `decor`, `CHAIR`, `PROP`), `sound.js` 효과음(처음에는 꺼짐)과 진동(처음에는 켜짐)
- `forge.js` 키우기 규칙(화면과 무관): 버티면 +1년, 제자리, 번아웃. 성공률 `ODDS`, 몸값 `WORTH`. `engine.js` 씨앗 난수(오늘의 직업용), `app.js` 화면, `avatar.js` 얼굴과 직급별 차림(`worn`), `style.css`

반도체, 개발·IT, 간호사, 교사, 디자이너, 공무원은 세부 직무로 나눈 묶음입니다. `jobs.js`의 `GROUPS`에 있고, 큰 갈래를 알아챈 뒤 세부 직무까지 이어서 묻습니다.

직업을 추가하려면 `jobs.js`에 한 줄을 넣고, `questions.js`에서 그 직업에 해당하는 질문의 `y`(그렇다), `m`(반반), `l`(드물게)에 id를 넣습니다. 다른 직업과 구별되는 질문이 하나는 있어야 합니다.

## 자주 틀리는 직업 찾기

GA4 `guess_result` 이벤트가 추측 결과를 보냅니다. 직접 적은 직업 이름은 보내지 않고 `custom`으로만 남깁니다.

- `job_id` 실제 직업, `correct` 맞혔는지, `guessed` 잘못 말한 직업(틀렸을 때), `shortlist` 셋 중 고르게 해서 맞혔는지
- `answers` 틀렸을 때의 답. 세 글자씩 끊어 앞 두 글자는 질문 번호(36진수), 뒤는 답(y 네, h 반반, n 아니요, s 모름). 질문을 추가하거나 순서를 바꾸면 번호가 달라지므로 `q_version`(질문 개수)이 같은 것끼리 봅니다.

GA4 관리 > 맞춤 정의에서 `job_id`, `correct`, `guessed`, `answers`, `q_version`을 이벤트 범위 측정기준으로 등록해야 보고서에 나옵니다. 등록하기 전의 값은 나중에 볼 수 없습니다.

탐색 보고서를 CSV(열 순서: job_id, guessed, answers, 이벤트 수)로 내보낸 뒤 `node grow/misses.js 파일.csv`를 실행하면 자주 헷갈리는 짝과, 표와 다르게 답한 질문이 나옵니다.

## 퀴즈 이탈과 언어 전환 이벤트

- `quiz_answer`: 질문에 답할 때마다. `q_no` 1부터의 문항 번호, `total` 그 시점의 최대 질문 수(기본 18, 갈래를 찾으면 늘어남)
- `quiz_abandon`: 결과 화면을 보기 전에 페이지를 떠나면 한 번(`pagehide`/`visibilitychange`). `q_no` 마지막으로 답한 문항, `total` 최대 문항 수. 결과가 나왔거나 게임을 시작한 뒤에는 보내지 않는다
- `language_change`: 헤더의 언어 링크 클릭. `to` = `en` | `ko`, `language_ui` = 떠나는 페이지의 언어
- `quiz_abandon`과 `language_change`는 페이지가 바로 닫히거나 이동하므로 gtag가 이벤트를 묶어 보내기를 기다리지 않고 GA4 `/g/collect`로 직접 `navigator.sendBeacon`한다(`beacon`, 헤더 링크는 `gaBeacon`). 그래서 `dataLayer`에는 남지 않는다
- GA4 관리 > 맞춤 정의에서 `q_no`, `total`, `to`를 이벤트 범위 측정기준으로 등록해야 보고서에 나온다

## 토스 미니앱과 함께 쓰기

이 폴더가 게임의 원본입니다. 토스 미니앱(비공개 저장소 `viaSSH/job-guess-toss`)은 여기의 `*.js`와 `style.css`를 고치지 않고 그대로 가져다 씁니다. 그래서 게임은 **이 폴더에서만** 고칩니다.

토스에서만 다른 것은 `window.GameHost`로 갈아 끼웁니다(`app.js`의 `HOST`, `sound.js`의 `HOST`). 블로그에는 `GameHost`가 없으므로 지금까지와 똑같이 움직입니다.

- `disk` 저장(`getItem`, `setItem`), `search` 들어올 때의 쿼리, `sign` 카드 이미지 아래 글, `gaId`와 `tags` GA 측정 ID와 모든 이벤트에 붙일 값
- `share(글, 쿼리)`, `saveImage(이미지)`, `haptic(종류, 위험, 길이)`, `score(오늘의 직업 첫 기록)`, `ranking()`, `onBack(함수)`, `close()`
- 돌아가는 버튼에는 `.goback`을 붙입니다. 안드로이드의 뒤로가기를 누르면 이 버튼을 누른 것으로 봅니다.

파일을 새로 만들면 토스 저장소의 `sync.json` 목록에도 넣어야 합니다.

## 영어판

`en/index.html`은 같은 파일을 읽은 뒤 `app.js` 바로 앞에서 `grow/en/*.js`를 읽어 글만 영어로 바꿉니다. 규칙, 숫자, 그림, 질문의 답 표는 한 벌뿐입니다.

- `grow/en/`: jobs, lines(업무 농담, `TREND`는 영어권 유행어), cheers, gold, ranks, questions, scenes(배경 속 글자). 번역이 아니라 영어로 새로 쓴 농담입니다.
- 화면 문구는 `app.js`에 `_("한국어", "영어")`로 나란히 있습니다.
- 돈은 같은 숫자를 `5만원` / `$50`로 보여 줍니다. 저장 기록과 링크의 숫자는 같습니다.
- 직업이나 질문을 추가하면 `grow/en/`에도 같은 id로 넣어야 합니다. 안 넣으면 영어 페이지에 한국어가 나옵니다.
- 배포할 때 `index.html`과 `en/index.html`의 `?v=`를 함께 올립니다.
