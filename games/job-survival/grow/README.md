# 내 직업 맞히고 전설까지 키우기

페이지는 한 칸 위의 `index.html`입니다. 파일을 고치면 `index.html`의 `?v=` 숫자를 올려 주세요.

- `jobs.js` 직업별의 글과 모습, `questions.js` 질문과 직업별 답, `guess.js` 추측 계산
- `lines.js` 카드 문구(직업별 문구와 유행 문구 `TREND`), `ranks.js` 직업별 직급, `gold.js` 황금 카드·캐릭터 한마디·숨은 것·칭호, `cheers.js` 승진 화면의 한마디(직업마다 6개), `scenes.js` 분야별 일터 그림, `sound.js` 효과음(처음에는 꺼짐)과 진동(처음에는 켜짐)
- `engine.js` 키우기 규칙(화면과 무관), `app.js` 화면, `avatar.js` 얼굴, `style.css`

반도체, 개발·IT, 간호사, 교사, 디자이너, 공무원은 세부 직무로 나눈 묶음입니다. `jobs.js`의 `GROUPS`에 있고, 큰 갈래를 알아챈 뒤 세부 직무까지 이어서 묻습니다.

직업을 추가하려면 `jobs.js`에 한 줄을 넣고, `questions.js`에서 그 직업에 해당하는 질문의 `y`(그렇다), `m`(반반), `l`(드물게)에 id를 넣습니다. 다른 직업과 구별되는 질문이 하나는 있어야 합니다.

## 자주 틀리는 직업 찾기

GA4 `guess_result` 이벤트가 추측 결과를 보냅니다. 직접 적은 직업 이름은 보내지 않고 `custom`으로만 남깁니다.

- `job_id` 실제 직업, `correct` 맞혔는지, `guessed` 잘못 말한 직업(틀렸을 때), `shortlist` 셋 중 고르게 해서 맞혔는지
- `answers` 틀렸을 때의 답. 세 글자씩 끊어 앞 두 글자는 질문 번호(36진수), 뒤는 답(y 네, h 반반, n 아니요, s 모름). 질문을 추가하거나 순서를 바꾸면 번호가 달라지므로 `q_version`(질문 개수)이 같은 것끼리 봅니다.

GA4 관리 > 맞춤 정의에서 `job_id`, `correct`, `guessed`, `answers`, `q_version`을 이벤트 범위 측정기준으로 등록해야 보고서에 나옵니다. 등록하기 전의 값은 나중에 볼 수 없습니다.

탐색 보고서를 CSV(열 순서: job_id, guessed, answers, 이벤트 수)로 내보낸 뒤 `node grow/misses.js 파일.csv`를 실행하면 자주 헷갈리는 짝과, 표와 다르게 답한 질문이 나옵니다.
