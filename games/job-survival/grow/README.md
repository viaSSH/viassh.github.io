# 내 직업 맞히고 전설까지 키우기

페이지는 한 칸 위의 `index.html`입니다. 파일을 고치면 `index.html`의 `?v=` 숫자를 올려 주세요.

- `jobs.js` 직업별의 글과 모습, `questions.js` 질문과 직업별 답, `guess.js` 추측 계산
- `lines.js` 카드 문구(직업별 문구와 유행 문구 `TREND`), `ranks.js` 직업별 직급, `scenes.js` 분야별 일터 그림
- `engine.js` 키우기 규칙(화면과 무관), `app.js` 화면, `avatar.js` 얼굴, `style.css`

반도체, 개발·IT, 간호사, 교사, 디자이너, 공무원은 세부 직무로 나눈 묶음입니다. `jobs.js`의 `GROUPS`에 있고, 큰 갈래를 알아챈 뒤 세부 직무까지 이어서 묻습니다.

직업을 추가하려면 `jobs.js`에 한 줄을 넣고, `questions.js`에서 그 직업에 해당하는 질문의 `y`(그렇다), `m`(반반), `l`(드물게)에 id를 넣습니다. 다른 직업과 구별되는 질문이 하나는 있어야 합니다.

GA4 `guess_result` 이벤트의 `job_id`, `correct`, `guessed`로 자주 틀리는 직업을 찾을 수 있습니다. 직접 적은 직업 이름은 보내지 않습니다.
