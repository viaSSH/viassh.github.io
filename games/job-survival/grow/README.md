# 직업 맞히고 키우기 (새 버전, 아직 공개 페이지에 연결하지 않음)

- `jobs.js` 직업 91개의 글과 모습, `questions.js` 질문과 직업별 답, `guess.js` 추측 계산
- `engine.js` 키우기 규칙(화면과 무관), `app.js` 화면, `avatar.js` 얼굴, `style.css`

직업을 추가하려면 `jobs.js`에 한 줄을 넣고, `questions.js`에서 그 직업에 해당하는 질문의 `y`(그렇다), `m`(반반), `l`(드물게)에 id를 넣습니다. 다른 직업과 구별되는 질문이 하나는 있어야 합니다.

GA4 `guess_result` 이벤트의 `job_id`, `correct`, `guessed`로 자주 틀리는 직업을 찾을 수 있습니다. 직접 적은 직업 이름은 보내지 않습니다.
