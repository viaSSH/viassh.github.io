# 여기서 고치지 마세요

이 폴더의 게임 파일은 비공개 저장소 `viaSSH/job-guess`의 `game/`을 그대로 가져온 사본입니다. 게임은 그 저장소에서 고칩니다.

- 가져오기: 두 저장소를 나란히 받아 두고 `node .github/job-guess/pull.mjs`. 바뀐 파일을 복사하고 `index.html`과 `en/index.html`의 스크립트 목록과 `?v=` 숫자도 맞춥니다.
- 확인: `node .github/job-guess/pull.mjs --check`. 여기서 고친 파일이 있으면 실패합니다. GitHub Actions도 같은 확인을 합니다.

페이지 설명, 검색 정보, 광고처럼 블로그에만 있는 것은 한 칸 위의 `index.html`과 `en/index.html`에서 고칩니다.
