# 하루의 계절 소개 페이지, 2026-12-17

App Store 의 마케팅 주소와 지원 주소가 모두 `/ko/apps/haru/` 인데, 이 페이지는 지원 안내뿐이라 게임 화면·영상·Google Play 링크가 없고 버전이 1.0.4 로 남아 있었다. 위에 소개를 두고 지원 안내는 그대로 아래(`#support`)에 남겼다.

| 사실 | 값 | 근거 |
| --- | --- | --- |
| iOS (KR) | 1.1.1, 2026-12-17 KST | [haru-store-20261217.json](haru-store-20261217.json) (Apple 공개 조회) |
| Android | 1.0.10, 2026-12-16 | 같은 파일 (KR·JP·US 공개 페이지) |

- 그림·영상은 새로 만들지 않았다. 헤더 그림은 App Store 헤더로 낸 승인 그림, 화면 6장은 두 스토어에 올라 있는 화면, 영상은 App Store 미리보기(29초)를 줄인 것이다. 파일 이름의 12자리는 내용 해시다.
- 영상은 누르기 전에는 받지 않는다(`preload="none"`).
- `apps.ts` 는 하루 블록만 바꿨다: [haru-store-source-deltas-20261217.json](haru-store-source-deltas-20261217.json). 기록관은 바꾸지 않았다.
- Google Play 가 1.1.1 로 바뀌면 근거 파일의 값과 하루 블록, 변경 기록을 함께 갱신한다.
