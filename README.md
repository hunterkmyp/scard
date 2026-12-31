# S카드 — 멜리스 솔리테어

`index.html` 을 두 번 누르면 실행됩니다. 인터넷 없이 됩니다(온라인 순위만 인터넷 필요).

| 파일 | 하는 일 |
|---|---|
| `game.js` | 규칙 · 화면 · 조작 · 저장 |
| `style.css` | 세 화면: `web`(웹) · `port`(폰 세로) · `land`(폰 가로) |
| `scene.js` | 지역 9곳의 이름 · 탁자 색 · 자수 그림 · 배경음악 |
| `audio.js` · `sfx-data.js` | 배경음악 재생 · 효과음 47개 |
| `rank.js` | 온라인 순위(Firebase `scard-1528c`) |
| `firestore.rules` | 지금 게시할 규칙(로그인 없음) |
| `firestore.secure.rules` | 익명 로그인을 켠 뒤 게시할 규칙(한 브라우저에 기록 하나) |
| `sw.js` · `pwa.js` · `manifest.webmanifest` | 웹판 오프라인 저장 · 홈 화면 추가 |
| `tools/music` | 배경음악 · 효과음 만드는 스크립트 |

- 저장: localStorage `melis_scard_save_v1`(기록) · `melis_scard_run_v2`(진행 중인 원정) · `melis_scard_audio_v1`(음량)
- 파일을 새로 더하거나 이름을 바꾸면 `sw.js` 의 `LIST` 도 고칩니다. 내용만 바꾸면 그대로 둡니다.
- 시험용(웹 주소에서는 안 됨): 주소 끝에 `#dev` 를 붙이면 `window.DEV` 로 상태를 볼 수 있습니다.
- 초안: `_초안-안티그래비티`

## 자료 출처
- 초상화: 멜리스 대륙(`games/aether/pr`) · 카드 뒷면 · 탁자 · 아이콘: 초안 자료
- 카드 · 금화 · 금속 소리: Kenney Casino Audio · RPG Audio (CC0)
- 음악 · 가락 효과음: 새로 작곡, FluidR3 GM 음원(MIT)으로 연주
- 글꼴: Hahmlet · IBM Plex Sans KR (SIL OFL 1.1)

## 순위 보안 켜는 순서
1. Firebase 콘솔 → Authentication → 로그인 방법 → 익명 사용 설정
2. 콘솔 → 프로젝트 설정 → 일반의 "웹 API 키"를 `rank.js` 의 `KEY` 에 넣고 배포
3. `firestore.secure.rules` 내용을 Firestore 규칙에 게시

2번보다 3번을 먼저 하면 그 사이에는 순위 올리기가 막힙니다.
