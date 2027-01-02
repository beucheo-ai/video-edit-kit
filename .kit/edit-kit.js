// 편집 키트 (전체판) — 데이터(KIT) + 런타임. ES 모듈: import { KIT, sampleMotion, ... } from "./edit-kit.js"
export const KIT = {"name":"편집 키트","version":"1.0","units":{"frame":"기준 프레임 1080×1920(세로). 다른 크기면 글자 크기·테두리·그림자에 W/1080 곱하기","size":"글자 크기·테두리·그림자·여백 = px (프레임 폭 1080 기준)","tracking":"자간 = 1/1000 em (letter-spacing = tracking/1000 × size)","stroke":"테두리 = 글자 바깥쪽 두께(px). CSS는 -webkit-text-stroke: 두께×2 + paint-order: stroke fill","shadow":"그림자 angle = 0°가 위쪽, 시계방향. offset = (sin·distance, −cos·distance)","pos":"모션 pos = 프레임 비율 오프셋 [x(폭 기준), y(높이 기준)]. 0.01 = 폭의 1%","scale":"모션 scale·scaleX·scaleY = % (100 = 원래 크기)","opacity":"모션 opacity = % (100 = 불투명)","blur":"모션 blur = px (1080 기준)","keys":"키 = [시간(초), 값, 이징]. 이징 = cubic-bezier [x1,y1,x2,y2] | \"hold\" | 없음(선형). 고정값은 배열 대신 숫자","wave":"물결(waveH 높이px, waveW 파장px, waveSpeed 초당 회전수) → 글자별 세로 오프셋으로 재현","displace":"뒤틀기(dispAmount, dispSize, dispEvolution) → SVG feTurbulence + feDisplacementMap","posterize":"posterize = 초당 프레임 수로 시간을 끊음 (뚝뚝 끊기는 손그림 느낌)"},"fonts":{"pretendardSB":{"name":"Pretendard SemiBold","family":"Kit pretendardSB","local":"Pretendard-SemiBold","url":null,"license":"OFL","source":"https://github.com/orioncactus/pretendard","css":"'Kit pretendardSB', 'Noto Sans KR', sans-serif","file":"fonts/Pretendard-SemiBold.woff2"},"eliceM":{"name":"엘리스 DX 널리체 Medium","family":"Kit eliceM","local":"EliceDXNeolli-Md","url":null,"license":"OFL","source":"https://noonnu.cc/font_page/1229","css":"'Kit eliceM', 'Noto Sans KR', sans-serif","file":"fonts/EliceDXNeolli-Medium.woff2"},"paperlogy4":{"name":"페이퍼로지 Regular","family":"Kit paperlogy4","local":"Paperlogy-4Regular","url":null,"license":"OFL","source":"https://noonnu.cc/font_page/1443","css":"'Kit paperlogy4', 'Noto Sans KR', sans-serif","file":"fonts/Paperlogy-4Regular.woff2"},"pretendardEB":{"name":"Pretendard ExtraBold","family":"Kit pretendardEB","local":"Pretendard-ExtraBold","url":null,"license":"OFL","source":"https://github.com/orioncactus/pretendard","css":"'Kit pretendardEB', 'Noto Sans KR', sans-serif","file":"fonts/Pretendard-ExtraBold.woff2"},"kku":{"name":"BM 꾸불림","family":"Kit kku","local":"BM kkubulim TTF","license":"OFL 표기(산돌구름)","css":"'Kit kku', cursive","file":"fonts/원본유지/BMKkubulimTTF.ttf","url":null},"dongle":{"name":"Dongle Bold","family":"Kit dongle","local":"Dongle-Bold","license":"OFL 1.1","css":"'Kit dongle', cursive","file":"fonts/Dongle-Bold.woff2","url":null},"chosun":{"name":"조선굵은명조","family":"Kit chosun","local":"ChosunKm","license":"무료·원본 그대로(조선일보사)","css":"'Kit chosun', serif","file":"fonts/원본유지/ChosunKm.TTF","url":null},"chaiH":{"name":"차이 활짝체 Heavy","family":"Kit chaiH","local":"Chai Hwaljjak Heavy","license":"차이 자체 약관 (원본 그대로·라이선스 전문 동봉)","css":"'Kit chaiH', cursive","file":"fonts/원본유지/ChaiHwaljjak-Heavy.otf","url":null},"wonjuB":{"name":"원주체 Bold","family":"Kit wonjuB","local":"Wonju Bold","license":"SIL OFL 1.1 (원주시 공식 가이드라인 확인·원본 그대로·라이선스 전문 동봉)","css":"'Kit wonjuB', sans-serif","file":"fonts/원본유지/Wonju-Bold.otf","url":null},"stylish":{"name":"스타일리시","family":"Kit stylish","local":"Stylish-Regular","url":null,"license":"SIL OFL 1.1 (원본 그대로·라이선스 전문 동봉)","source":"https://fonts.google.com/specimen/Stylish","css":"'Kit stylish', serif","file":"fonts/원본유지/Stylish-Regular.ttf"},"neujotB":{"name":"느좋체 B","family":"Kit neujotB","local":"NeujotB","url":null,"license":"SIL OFL 1.1 (파일 내 표기·woff2 변환·라이선스 전문 동봉)","css":"'Kit neujotB', 'Kit pretendardSB', sans-serif","file":"fonts/NeujotB.woff2"},"gowun":{"name":"고운돋움","family":"Kit gowun","local":"GowunDodum-Regular","url":null,"license":"SIL OFL 1.1 (원본 그대로·라이선스 전문 동봉)","source":"https://github.com/yangheeryu/Gowun-Dodum","css":"'Kit gowun', sans-serif","file":"fonts/GowunDodum-Regular.ttf"},"neurimbo":{"name":"느림보고딕 (설치돼 있을 때만)","family":"Kit neurimbo","local":"neurimboGothicRegular","url":null,"license":"재배포 금지 → 키트에 파일 없음. 사용자 컴퓨터에 설치돼 있으면 쓰고 없으면 고운돋움","source":"https://www.sandollcloud.com/free-font/18209/NeurimboGothic","css":"'Kit neurimbo', 'Kit gowun', sans-serif","file":null}},"categories":[{"id":"emphasis","name":"강조형","rule":"핵심 단어·숫자·결론. 한 화면에 1개만. 등장은 0.2초 안에 박히게."},{"id":"normal","name":"일반 자막형","rule":"말하는 내용 그대로 받아 적는 기본 자막. 하단 고정, 2줄 이하, 효과 최소."},{"id":"secondary","name":"보조 줄 (자막 2단)","rule":"메인 자막 1줄 + 바로 아래 작은 줄. 무료 대안·메뉴 경로·혼잣말·단서를 메인과 섞지 않고 따로 둔다."},{"id":"title","name":"제목·목차형","rule":"영상 상단에 고정되는 제목, 챕터 표시. 영상 내내 떠 있으니 모션은 등장만."}],"textStyles":[{"id":"제목5-흰종이","name":"제목 5 · 흰 종이 박스 2줄","category":"title","use":"상단 고정 제목. 흰 종이 박스, 위에서 찍힘 한 번","font":"eliceM","size":66,"fill":"#111111","strokes":[],"shadow":null,"tracking":-40,"scaleX":100,"rotate":-1.5,"sample":"아침 10분으로\n하루가 달라져요","bg":{"color":"#ffffff","opacity":1,"padding":24,"padX":112,"padY":50,"radius":0,"border":null,"shape":"paper"},"defaultIn":"위에서-찍힘"},{"id":"말자막박스1-검정","name":"말자막 박스 1 · 검정 박스","category":"normal","use":"초반 말자막(첫 문장들)에 쓰는 검정 박스, 이후 흰 박스(박스3)로 넘어감","font":"eliceM","size":60,"fill":"#ffffff","strokes":[],"shadow":null,"tracking":-20,"scaleX":100,"sample":"먼저 이걸 열고","bg":{"color":"#111111","opacity":1,"padding":14,"radius":0}},{"id":"말자막박스3-흰","name":"말자막 박스 3 · 흰 박스","category":"normal","use":"초반 검정 박스 뒤에 쓰는 흰 박스 말자막(테두리 없음)","font":"eliceM","size":60,"fill":"#111111","strokes":[],"shadow":null,"tracking":-20,"scaleX":100,"sample":"먼저 이걸 열고","bg":{"color":"#ffffff","opacity":1,"padding":14,"radius":0}},{"id":"보조자막-꾸불림","name":"보조자막 · 꾸불림","wiggle":{"amp":3.2,"rot":3,"fps":10},"category":"secondary","use":"말자막 바로 위, 내용이 넘치거나 메시지가 있을 때. 흰 손글씨 + 옅은 그림자","font":"kku","size":62,"fill":"#ffffff","strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.5,"angle":135,"distance":0,"size":0,"blur":12},"tracking":-20,"scaleX":100,"sample":"(생각보다 쉬워요...)"},{"id":"말강조10-흰","name":"말 강조 10 · 흰 스타일리시","category":"emphasis","use":"문장 마지막 칸 강조. 흰 글자 + 검정 외곽, 그림자 없음","font":"stylish","size":84.97,"fill":"#ffffff","strokes":[{"color":"#000000","width":3}],"bg":null,"shadow":null,"tracking":-40,"scaleX":100,"italic":true,"sample":"아 이렇게 쓰는구나","defaultIn":"떨어져-한번-튐"},{"id":"말강조9-레몬","name":"말 강조 9 · 이중선(세트색+진갈) · 원주체 · 레몬 세트","category":"emphasis","use":"감성 문장 강조: 왼쪽에서 스며들며 등장","font":"wonjuB","size":84,"fill":"#3a312d","strokes":[{"color":"#f9f9b8","width":6.7},{"color":"#3a312d","width":9.1}],"bg":null,"shadow":null,"tracking":-20,"scaleX":100,"italic":false,"review":"확정","sample":"바로 써먹기 좋아요","defaultIn":"왼쪽-스며듦"},{"id":"말강조11-레몬","name":"말 강조 11 · 이중선 · 차이 활짝체 · 레몬 세트","category":"emphasis","use":"진지한 설명, 경고, 사실 전달","font":"chaiH","size":69,"fill":"#3a312d","strokes":[{"color":"#f9f9b8","width":5.5},{"color":"#3a312d","width":7.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"review":"확정","sample":"여기서 한 번 저장하세요","defaultIn":"세로-눌려-박힘","italic":false,"defaultLoop":"늘었다-눌림"},{"id":"제목4-레몬","name":"상단 제목 4 · 찢은 종이 · 레몬","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#f9f9b8","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목6-레몬","name":"상단 제목 6 · 2단 훅 큰 장체 · 레몬","category":"title","use":"훅 1~2초 큰 줄. 흰 굵은 장체 + 부드러운 그림자, 위에 작은 줄","font":"wonjuB","size":140,"fill":"#f9f9b8","strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.5,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"sample":"자막 한 번에 달기","scaleX":88},{"id":"챕터-레몬","name":"챕터 · 대괄호 · 레몬","category":"title","use":"챕터 제목 상단 고정. 청록 장체 + 대괄호 \"[1. …]\"","font":"wonjuB","size":62,"fill":"#f3e080","strokes":[{"color":"#3a312d","width":1.5}],"bg":null,"shadow":{"color":"#000000","opacity":0.3,"angle":180,"distance":2,"size":0,"blur":6},"tracking":-40,"sample":"[1. 준비물 챙기기]","scaleX":88,"defaultIn":"가운데서-열림"},{"id":"제목4-연두","name":"상단 제목 4 · 찢은 종이 · 연두","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#cef2b8","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목6-연두","name":"상단 제목 6 · 2단 훅 큰 장체 · 연두","category":"title","use":"훅 1~2초 큰 줄. 흰 굵은 장체 + 부드러운 그림자, 위에 작은 줄","font":"wonjuB","size":140,"fill":"#cef2b8","strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.5,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"sample":"자막 한 번에 달기","scaleX":88},{"id":"챕터-연두","name":"챕터 · 대괄호 · 연두","category":"title","use":"챕터 제목 상단 고정. 청록 장체 + 대괄호 \"[1. …]\"","font":"wonjuB","size":62,"fill":"#a5e088","strokes":[{"color":"#3a312d","width":1.5}],"bg":null,"shadow":{"color":"#000000","opacity":0.3,"angle":180,"distance":2,"size":0,"blur":6},"tracking":-40,"sample":"[1. 준비물 챙기기]","scaleX":88,"defaultIn":"가운데서-열림"},{"id":"말강조9-연두","name":"말 강조 9 · 이중선(세트색+진갈) · 원주체 · 연두 세트","category":"emphasis","use":"감성 문장 강조: 왼쪽에서 스며들며 등장","font":"wonjuB","size":84,"fill":"#3a312d","strokes":[{"color":"#cef2b8","width":6.7},{"color":"#3a312d","width":9.1}],"bg":null,"shadow":null,"tracking":-20,"scaleX":100,"italic":false,"review":"확정","sample":"바로 써먹기 좋아요","defaultIn":"왼쪽-스며듦"},{"id":"말강조11-연두","name":"말 강조 11 · 이중선 · 차이 활짝체 · 연두 세트","category":"emphasis","use":"진지한 설명, 경고, 사실 전달","font":"chaiH","size":69,"fill":"#3a312d","strokes":[{"color":"#cef2b8","width":5.5},{"color":"#3a312d","width":7.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"review":"확정","sample":"여기서 한 번 저장하세요","defaultIn":"세로-눌려-박힘","italic":false,"defaultLoop":"늘었다-눌림"},{"id":"제목4-민트","name":"상단 제목 4 · 찢은 종이 · 민트","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#b8f2e3","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목6-민트","name":"상단 제목 6 · 2단 훅 큰 장체 · 민트","category":"title","use":"훅 1~2초 큰 줄. 흰 굵은 장체 + 부드러운 그림자, 위에 작은 줄","font":"wonjuB","size":140,"fill":"#b8f2e3","strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.5,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"sample":"자막 한 번에 달기","scaleX":88},{"id":"챕터-민트","name":"챕터 · 대괄호 · 민트","category":"title","use":"챕터 제목 상단 고정. 청록 장체 + 대괄호 \"[1. …]\"","font":"wonjuB","size":62,"fill":"#7fe3cd","strokes":[{"color":"#3a312d","width":1.5}],"bg":null,"shadow":{"color":"#000000","opacity":0.3,"angle":180,"distance":2,"size":0,"blur":6},"tracking":-40,"sample":"[1. 준비물 챙기기]","scaleX":88,"defaultIn":"가운데서-열림"},{"id":"말강조9-민트","name":"말 강조 9 · 이중선(세트색+진갈) · 원주체 · 민트 세트","category":"emphasis","use":"감성 문장 강조: 왼쪽에서 스며들며 등장","font":"wonjuB","size":84,"fill":"#3a312d","strokes":[{"color":"#b8f2e3","width":6.7},{"color":"#3a312d","width":9.1}],"bg":null,"shadow":null,"tracking":-20,"scaleX":100,"italic":false,"review":"확정","sample":"바로 써먹기 좋아요","defaultIn":"왼쪽-스며듦"},{"id":"말강조11-민트","name":"말 강조 11 · 이중선 · 차이 활짝체 · 민트 세트","category":"emphasis","use":"진지한 설명, 경고, 사실 전달","font":"chaiH","size":69,"fill":"#3a312d","strokes":[{"color":"#b8f2e3","width":5.5},{"color":"#3a312d","width":7.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"review":"확정","sample":"여기서 한 번 저장하세요","defaultIn":"세로-눌려-박힘","italic":false,"defaultLoop":"늘었다-눌림"},{"id":"제목4-라벤더","name":"상단 제목 4 · 찢은 종이 · 라벤더","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#d8caf9","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목6-라벤더","name":"상단 제목 6 · 2단 훅 큰 장체 · 라벤더","category":"title","use":"훅 1~2초 큰 줄. 흰 굵은 장체 + 부드러운 그림자, 위에 작은 줄","font":"wonjuB","size":140,"fill":"#d8caf9","strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.5,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"sample":"자막 한 번에 달기","scaleX":88},{"id":"챕터-라벤더","name":"챕터 · 대괄호 · 라벤더","category":"title","use":"챕터 제목 상단 고정. 청록 장체 + 대괄호 \"[1. …]\"","font":"wonjuB","size":62,"fill":"#b9a1f3","strokes":[{"color":"#3a312d","width":1.5}],"bg":null,"shadow":{"color":"#000000","opacity":0.3,"angle":180,"distance":2,"size":0,"blur":6},"tracking":-40,"sample":"[1. 준비물 챙기기]","scaleX":88,"defaultIn":"가운데서-열림"},{"id":"말강조9-라벤더","name":"말 강조 9 · 이중선(세트색+진갈) · 원주체 · 라벤더 세트","category":"emphasis","use":"감성 문장 강조: 왼쪽에서 스며들며 등장","font":"wonjuB","size":84,"fill":"#3a312d","strokes":[{"color":"#d8caf9","width":6.7},{"color":"#3a312d","width":9.1}],"bg":null,"shadow":null,"tracking":-20,"scaleX":100,"italic":false,"review":"확정","sample":"바로 써먹기 좋아요","defaultIn":"왼쪽-스며듦"},{"id":"말강조11-라벤더","name":"말 강조 11 · 이중선 · 차이 활짝체 · 라벤더 세트","category":"emphasis","use":"진지한 설명, 경고, 사실 전달","font":"chaiH","size":69,"fill":"#3a312d","strokes":[{"color":"#d8caf9","width":5.5},{"color":"#3a312d","width":7.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"review":"확정","sample":"여기서 한 번 저장하세요","defaultIn":"세로-눌려-박힘","italic":false,"defaultLoop":"늘었다-눌림"},{"id":"제목4-분홍","name":"상단 제목 4 · 찢은 종이 · 분홍","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#fbd5e3","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목6-분홍","name":"상단 제목 6 · 2단 훅 큰 장체 · 분홍","category":"title","use":"훅 1~2초 큰 줄. 흰 굵은 장체 + 부드러운 그림자, 위에 작은 줄","font":"wonjuB","size":140,"fill":"#fbd5e3","strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.5,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"sample":"자막 한 번에 달기","scaleX":88},{"id":"챕터-분홍","name":"챕터 · 대괄호 · 분홍","category":"title","use":"챕터 제목 상단 고정. 청록 장체 + 대괄호 \"[1. …]\"","font":"wonjuB","size":62,"fill":"#f7b5d1","strokes":[{"color":"#3a312d","width":1.5}],"bg":null,"shadow":{"color":"#000000","opacity":0.3,"angle":180,"distance":2,"size":0,"blur":6},"tracking":-40,"sample":"[1. 준비물 챙기기]","scaleX":88,"defaultIn":"가운데서-열림"},{"id":"말강조9-분홍","name":"말 강조 9 · 이중선(세트색+진갈) · 원주체 · 분홍 세트","category":"emphasis","use":"감성 문장 강조: 왼쪽에서 스며들며 등장","font":"wonjuB","size":84,"fill":"#3a312d","strokes":[{"color":"#fbd5e3","width":6.7},{"color":"#3a312d","width":9.1}],"bg":null,"shadow":null,"tracking":-20,"scaleX":100,"italic":false,"review":"확정","sample":"바로 써먹기 좋아요","defaultIn":"왼쪽-스며듦"},{"id":"말강조11-분홍","name":"말 강조 11 · 이중선 · 차이 활짝체 · 분홍 세트","category":"emphasis","use":"진지한 설명, 경고, 사실 전달","font":"chaiH","size":69,"fill":"#3a312d","strokes":[{"color":"#fbd5e3","width":5.5},{"color":"#3a312d","width":7.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"review":"확정","sample":"여기서 한 번 저장하세요","defaultIn":"세로-눌려-박힘","italic":false,"defaultLoop":"늘었다-눌림"},{"id":"제목4-레몬-종이","name":"상단 제목 4 · 종이만 · 레몬","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#00000000","strokes":[],"bg":{"color":"#f9f9b8","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-레몬-글자","name":"상단 제목 4 · 글자만 · 레몬","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#00000000","opacity":1,"padding":22,"radius":0,"border":{"color":"#00000000","width":1.5},"shape":"paper"},"shadow":null,"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-연두-종이","name":"상단 제목 4 · 종이만 · 연두","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#00000000","strokes":[],"bg":{"color":"#cef2b8","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-연두-글자","name":"상단 제목 4 · 글자만 · 연두","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#00000000","opacity":1,"padding":22,"radius":0,"border":{"color":"#00000000","width":1.5},"shape":"paper"},"shadow":null,"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-민트-종이","name":"상단 제목 4 · 종이만 · 민트","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#00000000","strokes":[],"bg":{"color":"#b8f2e3","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-민트-글자","name":"상단 제목 4 · 글자만 · 민트","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#00000000","opacity":1,"padding":22,"radius":0,"border":{"color":"#00000000","width":1.5},"shape":"paper"},"shadow":null,"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-라벤더-종이","name":"상단 제목 4 · 종이만 · 라벤더","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#00000000","strokes":[],"bg":{"color":"#d8caf9","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-라벤더-글자","name":"상단 제목 4 · 글자만 · 라벤더","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#00000000","opacity":1,"padding":22,"radius":0,"border":{"color":"#00000000","width":1.5},"shape":"paper"},"shadow":null,"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-분홍-종이","name":"상단 제목 4 · 종이만 · 분홍","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#00000000","strokes":[],"bg":{"color":"#fbd5e3","opacity":1,"padding":22,"radius":0,"border":{"color":"#3a312d","width":1.5},"shape":"paper"},"shadow":{"color":"#000000","opacity":0.12,"angle":180,"distance":3,"size":0,"blur":10},"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목4-분홍-글자","name":"상단 제목 4 · 글자만 · 분홍","category":"title","use":"영상 내내 고정되는 상단 제목. 살짝 기운 찢은 종이 + 굵은 손글씨","font":"chaiH","size":72,"fill":"#3a312d","strokes":[],"bg":{"color":"#00000000","opacity":1,"padding":22,"radius":0,"border":{"color":"#00000000","width":1.5},"shape":"paper"},"shadow":null,"tracking":-30,"sample":"주말엔 뭐 하지?","scaleX":100,"rotate":-2},{"id":"제목7-레몬","name":"상단 제목 7 · 명조 검정선 · 레몬","category":"title","use":"도입부 큰 훅 제목 3~5줄. 조선굵은명조 + 검정 2px 외곽선, 커지며-나타남으로 등장. y = 글자 묶음 가운데(기본 960 = 화면 정중앙), 줄이 늘어도 가운데 유지","font":"chosun","size":136,"fill":"#f9f9b8","strokes":[{"color":"#000000","width":2}],"bg":null,"shadow":null,"tracking":-140,"scaleX":100,"sample":"매일 쓰는데\n아무도 모르는\n단축키 3가지","defaultIn":"커지며-나타남","anchor":"center","defaultY":960},{"id":"제목8-레몬","name":"상단 제목 8 · 느좋체 글자 팝 · 레몬","category":"title","use":"도입부 2줄 훅. 흰 느좋체 + 얇은 검정 1.5px 선(그림자 없음), *단어* 는 세트 강조색. 글자마다-톡으로 한 글자씩(줄마다 동시에). label 에 작은 윗줄","font":"neujotB","size":108,"fill":"#ffffff","accent":"#f3e080","strokes":[{"color":"#000000","width":1.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"sample":"주말 아침\n*산책* 코스","sampleLabel":"요즘 제일 좋아하는","label":{"font":"neujotB","size":46,"color":"#ffffff","align":"center","gap":14,"stroke":{"color":"#000000","width":1}},"defaultIn":"글자마다-톡"},{"id":"제목9-레몬","name":"상단 제목 9 · 네온 이중선 괄호 · 레몬","category":"title","use":"도입부 비교·선택 훅 \"(A vs B)\". 얇은 흰 괄호가 먼저 뜨고 네온으로 써진 뒤 검정 글자 + 세트 강조색 안선 + 검정 바깥선으로 굳음. 글꼴은 느림보고딕(설치돼 있을 때), 없으면 고운돋움","font":"neurimbo","size":124,"fill":"#000000","strokes":[{"color":"#f3e080","width":7},{"color":"#000000","width":10}],"neonGlow":"#f3e080","bg":null,"shadow":null,"tracking":-16,"scaleX":85,"parens":{"font":"pretendardSB","color":"#ffffff","size":1.2,"scaleY":1.3},"smallWords":{"vs":0.78},"sample":"(종이vs태블릿)","defaultIn":"네온-써짐-이중선"},{"id":"제목7-연두","name":"상단 제목 7 · 명조 검정선 · 연두","category":"title","use":"도입부 큰 훅 제목 3~5줄. 조선굵은명조 + 검정 2px 외곽선, 커지며-나타남으로 등장. y = 글자 묶음 가운데(기본 960 = 화면 정중앙), 줄이 늘어도 가운데 유지","font":"chosun","size":136,"fill":"#cef2b8","strokes":[{"color":"#000000","width":2}],"bg":null,"shadow":null,"tracking":-140,"scaleX":100,"sample":"매일 쓰는데\n아무도 모르는\n단축키 3가지","defaultIn":"커지며-나타남","anchor":"center","defaultY":960},{"id":"제목8-연두","name":"상단 제목 8 · 느좋체 글자 팝 · 연두","category":"title","use":"도입부 2줄 훅. 흰 느좋체 + 얇은 검정 1.5px 선(그림자 없음), *단어* 는 세트 강조색. 글자마다-톡으로 한 글자씩(줄마다 동시에). label 에 작은 윗줄","font":"neujotB","size":108,"fill":"#ffffff","accent":"#a5e088","strokes":[{"color":"#000000","width":1.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"sample":"주말 아침\n*산책* 코스","sampleLabel":"요즘 제일 좋아하는","label":{"font":"neujotB","size":46,"color":"#ffffff","align":"center","gap":14,"stroke":{"color":"#000000","width":1}},"defaultIn":"글자마다-톡"},{"id":"제목9-연두","name":"상단 제목 9 · 네온 이중선 괄호 · 연두","category":"title","use":"도입부 비교·선택 훅 \"(A vs B)\". 얇은 흰 괄호가 먼저 뜨고 네온으로 써진 뒤 검정 글자 + 세트 강조색 안선 + 검정 바깥선으로 굳음. 글꼴은 느림보고딕(설치돼 있을 때), 없으면 고운돋움","font":"neurimbo","size":124,"fill":"#000000","strokes":[{"color":"#a5e088","width":7},{"color":"#000000","width":10}],"neonGlow":"#a5e088","bg":null,"shadow":null,"tracking":-16,"scaleX":85,"parens":{"font":"pretendardSB","color":"#ffffff","size":1.2,"scaleY":1.3},"smallWords":{"vs":0.78},"sample":"(종이vs태블릿)","defaultIn":"네온-써짐-이중선"},{"id":"제목7-민트","name":"상단 제목 7 · 명조 검정선 · 민트","category":"title","use":"도입부 큰 훅 제목 3~5줄. 조선굵은명조 + 검정 2px 외곽선, 커지며-나타남으로 등장. y = 글자 묶음 가운데(기본 960 = 화면 정중앙), 줄이 늘어도 가운데 유지","font":"chosun","size":136,"fill":"#b8f2e3","strokes":[{"color":"#000000","width":2}],"bg":null,"shadow":null,"tracking":-140,"scaleX":100,"sample":"매일 쓰는데\n아무도 모르는\n단축키 3가지","defaultIn":"커지며-나타남","anchor":"center","defaultY":960},{"id":"제목8-민트","name":"상단 제목 8 · 느좋체 글자 팝 · 민트","category":"title","use":"도입부 2줄 훅. 흰 느좋체 + 얇은 검정 1.5px 선(그림자 없음), *단어* 는 세트 강조색. 글자마다-톡으로 한 글자씩(줄마다 동시에). label 에 작은 윗줄","font":"neujotB","size":108,"fill":"#ffffff","accent":"#7fe3cd","strokes":[{"color":"#000000","width":1.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"sample":"주말 아침\n*산책* 코스","sampleLabel":"요즘 제일 좋아하는","label":{"font":"neujotB","size":46,"color":"#ffffff","align":"center","gap":14,"stroke":{"color":"#000000","width":1}},"defaultIn":"글자마다-톡"},{"id":"제목9-민트","name":"상단 제목 9 · 네온 이중선 괄호 · 민트","category":"title","use":"도입부 비교·선택 훅 \"(A vs B)\". 얇은 흰 괄호가 먼저 뜨고 네온으로 써진 뒤 검정 글자 + 세트 강조색 안선 + 검정 바깥선으로 굳음. 글꼴은 느림보고딕(설치돼 있을 때), 없으면 고운돋움","font":"neurimbo","size":124,"fill":"#000000","strokes":[{"color":"#7fe3cd","width":7},{"color":"#000000","width":10}],"neonGlow":"#7fe3cd","bg":null,"shadow":null,"tracking":-16,"scaleX":85,"parens":{"font":"pretendardSB","color":"#ffffff","size":1.2,"scaleY":1.3},"smallWords":{"vs":0.78},"sample":"(종이vs태블릿)","defaultIn":"네온-써짐-이중선"},{"id":"제목7-라벤더","name":"상단 제목 7 · 명조 검정선 · 라벤더","category":"title","use":"도입부 큰 훅 제목 3~5줄. 조선굵은명조 + 검정 2px 외곽선, 커지며-나타남으로 등장. y = 글자 묶음 가운데(기본 960 = 화면 정중앙), 줄이 늘어도 가운데 유지","font":"chosun","size":136,"fill":"#d8caf9","strokes":[{"color":"#000000","width":2}],"bg":null,"shadow":null,"tracking":-140,"scaleX":100,"sample":"매일 쓰는데\n아무도 모르는\n단축키 3가지","defaultIn":"커지며-나타남","anchor":"center","defaultY":960},{"id":"제목8-라벤더","name":"상단 제목 8 · 느좋체 글자 팝 · 라벤더","category":"title","use":"도입부 2줄 훅. 흰 느좋체 + 얇은 검정 1.5px 선(그림자 없음), *단어* 는 세트 강조색. 글자마다-톡으로 한 글자씩(줄마다 동시에). label 에 작은 윗줄","font":"neujotB","size":108,"fill":"#ffffff","accent":"#a888f5","strokes":[{"color":"#000000","width":1.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"sample":"주말 아침\n*산책* 코스","sampleLabel":"요즘 제일 좋아하는","label":{"font":"neujotB","size":46,"color":"#ffffff","align":"center","gap":14,"stroke":{"color":"#000000","width":1}},"defaultIn":"글자마다-톡"},{"id":"제목9-라벤더","name":"상단 제목 9 · 네온 이중선 괄호 · 라벤더","category":"title","use":"도입부 비교·선택 훅 \"(A vs B)\". 얇은 흰 괄호가 먼저 뜨고 네온으로 써진 뒤 검정 글자 + 세트 강조색 안선 + 검정 바깥선으로 굳음. 글꼴은 느림보고딕(설치돼 있을 때), 없으면 고운돋움","font":"neurimbo","size":124,"fill":"#000000","strokes":[{"color":"#a888f5","width":7},{"color":"#000000","width":10}],"neonGlow":"#a888f5","bg":null,"shadow":null,"tracking":-16,"scaleX":85,"parens":{"font":"pretendardSB","color":"#ffffff","size":1.2,"scaleY":1.3},"smallWords":{"vs":0.78},"sample":"(종이vs태블릿)","defaultIn":"네온-써짐-이중선"},{"id":"제목7-분홍","name":"상단 제목 7 · 명조 검정선 · 분홍","category":"title","use":"도입부 큰 훅 제목 3~5줄. 조선굵은명조 + 검정 2px 외곽선, 커지며-나타남으로 등장. y = 글자 묶음 가운데(기본 960 = 화면 정중앙), 줄이 늘어도 가운데 유지","font":"chosun","size":136,"fill":"#fbd5e3","strokes":[{"color":"#000000","width":2}],"bg":null,"shadow":null,"tracking":-140,"scaleX":100,"sample":"매일 쓰는데\n아무도 모르는\n단축키 3가지","defaultIn":"커지며-나타남","anchor":"center","defaultY":960},{"id":"제목8-분홍","name":"상단 제목 8 · 느좋체 글자 팝 · 분홍","category":"title","use":"도입부 2줄 훅. 흰 느좋체 + 얇은 검정 1.5px 선(그림자 없음), *단어* 는 세트 강조색. 글자마다-톡으로 한 글자씩(줄마다 동시에). label 에 작은 윗줄","font":"neujotB","size":108,"fill":"#ffffff","accent":"#f59cc4","strokes":[{"color":"#000000","width":1.5}],"bg":null,"shadow":null,"tracking":-30,"scaleX":100,"sample":"주말 아침\n*산책* 코스","sampleLabel":"요즘 제일 좋아하는","label":{"font":"neujotB","size":46,"color":"#ffffff","align":"center","gap":14,"stroke":{"color":"#000000","width":1}},"defaultIn":"글자마다-톡"},{"id":"제목9-분홍","name":"상단 제목 9 · 네온 이중선 괄호 · 분홍","category":"title","use":"도입부 비교·선택 훅 \"(A vs B)\". 얇은 흰 괄호가 먼저 뜨고 네온으로 써진 뒤 검정 글자 + 세트 강조색 안선 + 검정 바깥선으로 굳음. 글꼴은 느림보고딕(설치돼 있을 때), 없으면 고운돋움","font":"neurimbo","size":124,"fill":"#000000","strokes":[{"color":"#f59cc4","width":7},{"color":"#000000","width":10}],"neonGlow":"#f59cc4","bg":null,"shadow":null,"tracking":-16,"scaleX":85,"parens":{"font":"pretendardSB","color":"#ffffff","size":1.2,"scaleY":1.3},"smallWords":{"vs":0.78},"sample":"(종이vs태블릿)","defaultIn":"네온-써짐-이중선"},{"strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.35,"angle":180,"distance":2,"size":0,"blur":20},"tracking":-100,"scaleX":85,"id":"부제-타자기","name":"부제 · 타자기 + 커서","category":"title","use":"훅 다음 부제·감탄 한마디 (\"두 달째 쓰는 중...\"). 굵은 명조 장평 85, 회백색. 커서가 먼저 뜨고 글자당 0.07초로 써진 뒤 0.25초 뒤 커서가 사라짐","font":"chosun","size":108,"fill":"rgba(242,242,242,.9)","typing":0.07,"cursor":true,"defaultY":280,"sample":"두 달째 쓰는 중..."},{"strokes":[],"bg":{"color":"#ffffff","opacity":1,"padding":36,"radius":0,"border":{"color":"#3a312d","width":2.5}},"shadow":{"color":"#000000","opacity":0.25,"angle":180,"distance":2,"size":0,"blur":12},"tracking":-10,"scaleX":100,"id":"가게라벨","name":"가게 라벨 · 번호 동그라미 + 흰 박스","category":"title","use":"가게·장소 소개. 흰 박스(진갈 테두리) 안 상호, 위에 흰 동그라미 번호(label 에 숫자). 모션 없이 장면과 함께","font":"paperlogy4","size":44,"fill":"#222222","label":{"font":"paperlogy4","size":30,"color":"#222222","badge":"#ffffff","gap":12},"defaultY":300,"sample":"골목 책방 소소","sampleLabel":"1"},{"strokes":[{"color":"#111111","width":1.6}],"bg":null,"shadow":null,"tracking":0,"scaleX":85,"id":"추천도장","name":"추천 도장 · 사인 + 별점","category":"emphasis","use":"가게·메뉴 평가. 큰 명조 도장 글자(\"추천\" 등) + 흰 번짐 빛, 비스듬한 사인(label), 아래 별(stars 개수 = 레이어 stars). 도장 콕 → 사인 스윽 → 별 하나씩 뿅. 집중선(n-focus-lines)과 같이. 점수에 따라 별 개수를 바꿔 씀 (1~5)","font":"chosun","size":190,"fill":"#ffffff","glows":[[0,0,22,"#ffffff",0.9],[0,0,46,"#ffffff",0.55]],"stars":{"count":5,"size":86,"gap":30,"pop":{"at":0.15,"stagger":0.05,"dur":0.18}},"label":{"font":"chosun","size":96,"color":"#ffffff","pos":"center","dx":-140,"dy":-195,"rotate":-27,"stroke":{"color":"#111111","width":1.4},"glows":[[0,0,16,"#ffffff",0.8]],"in":{"at":0.1,"dur":0.25,"dx":-40}},"defaultIn":"흐림-걷히며-박힘","defaultY":770,"sample":"추천","sampleLabel":"또 올게요 ♡"},{"strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.55,"angle":180,"distance":2,"size":0,"blur":14},"tracking":-70,"scaleX":100,"id":"코멘트-작은","name":"작은 코멘트 · 상단 2줄","category":"secondary","use":"속마음·솔직 코멘트·작은 팁 (\"처음 왔다면 이것부터..\"). 작은 흰 고딕 + 옅은 그림자, 모션 없음. 흰 박스 팝 위 작은 줄로도 씀","font":"pretendardSB","size":46,"fill":"#ffffff","defaultY":400,"sample":"처음 왔다면\n이것부터 보세요"},{"strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.55,"angle":180,"distance":1,"size":0,"blur":10},"tracking":-50,"scaleX":100,"id":"손글씨-한마디","name":"손글씨 한마디","category":"secondary","use":"덧붙이는 한마디 (\"+포장도 꼼꼼함\"). 흰 손글씨. 레이어에 \"twinkle\":true 면 주변에 반짝이 가루","font":"kku","size":56,"fill":"#ffffff","twinkle":{"on":false,"n":22,"ring":false,"sx":1.15,"sy":1.6,"seed":3},"defaultY":1420,"sample":"+포장도 꼼꼼함"},{"strokes":[{"color":"#333333","width":1.4}],"bg":null,"shadow":null,"tracking":-100,"scaleX":85,"id":"리액션-반짝","name":"리액션 · 반짝이 네온","category":"emphasis","use":"맛·감탄 리액션 (\"이건 못 참지~♡\"). 흰 명조 + 흰 네온, 둘레에 별·점·하트 반짝이. 반짝이 먼저 → 160%에서 크게 등장","font":"chosun","size":118,"fill":"#ffffff","glows":[[0,0,8,"#ffffff",1],[0,0,18,"#ffffff",1],[0,0,36,"#ffffff",0.95],[0,0,70,"#ffffff",0.8],[0,0,120,"#ffffff",0.55]],"twinkle":{"on":true,"n":34,"ring":true,"sx":1.05,"sy":1.9,"seed":7},"defaultIn":"크게서-제자리","defaultY":1120,"sample":"이건 못 참지~♡"},{"strokes":[{"color":"#4a4a4a","width":3}],"bg":null,"shadow":null,"tracking":-220,"scaleX":85,"id":"결론-쫀득","name":"큰 결론 · 위아래 쫀득 + 반짝 플래시","category":"emphasis","use":"한 줄 결론 (\"이번 달 최고의 발견\"). 흰 명조 + 진회색 선 + 흰 네온, 글자끼리 살짝 겹침. 위아래 쫀득 등장 → 0.3초부터 빛·반짝이가 확 커졌다 가라앉음","font":"chosun","size":150,"fill":"#ffffff","glows":[[0,0,8,"#ffffff",1],[0,0,18,"#ffffff",1],[0,0,36,"#ffffff",0.95],[0,0,70,"#ffffff",0.8],[0,0,120,"#ffffff",0.55]],"twinkle":{"on":true,"n":26,"ring":false,"sx":1.1,"sy":1.4,"seed":11},"flash":{"at":0.3,"dur":0.45},"defaultIn":"세로-눌림-늘어남","defaultY":300,"sample":"이번 달 최고의 발견"},{"strokes":[],"bg":null,"shadow":{"color":"#000000","opacity":0.3,"angle":180,"distance":3,"size":0,"blur":28},"tracking":-100,"scaleX":85,"id":"한줄-회색","name":"큰 얇은 회색 한 줄","category":"emphasis","use":"담담한 한 줄 (\"어느새 다 봤다\"). 연회색 명조 + 옅은 그림자, 모션 없음. 꿀팁 메모·정리 한 줄은 이 스타일에 \"scale\":0.6~0.7","font":"chosun","size":150,"fill":"rgba(236,236,236,.86)","defaultY":480,"sample":"어느새 다 봤다"},{"strokes":[{"color":"#5a0f10","width":2.2}],"bg":null,"shadow":null,"tracking":-50,"scaleX":100,"id":"불만-빨강","name":"불만 · 빨간 손글씨 (부들부들)","category":"emphasis","use":"불만·반전 (\"주차가 너무 어렵다\"). 빨간 손글씨 + 진한 빨강 선 + 흐린 잔상, 살짝 기울임, 계속 떨림 반복. 색 세트와 관계없이 빨강","font":"kku","size":78,"fill":"#e3262b","glows":[[7,6,0,"#e3262b",0.35]],"rotate":-3,"defaultLoop":"계속-떨림","defaultY":1180,"sample":"주차가 너무 어렵다"},{"strokes":[],"bg":{"color":"#ffffff","opacity":1,"padding":56,"radius":0,"border":{"color":"#222222","width":2.5}},"shadow":{"color":"#000000","opacity":0.25,"angle":180,"distance":3,"size":0,"blur":20},"tracking":-60,"scaleX":100,"id":"한마디-박스","name":"한마디 · 흰 박스 팝","category":"emphasis","use":"짧은 평가 한마디 (\"생각보다 작아요\"). 흰 박스 + 진한 테두리 + 진한 글자, 40%에서 커지며 뿅. 위에 코멘트-작은 한 줄을 같이","font":"paperlogy4","size":72,"fill":"#222222","defaultIn":"박스-부풀기","defaultY":500,"sample":"생각보다 작아요"},{"strokes":[{"color":"#333333","width":3}],"bg":null,"shadow":null,"tracking":0,"scaleX":85,"id":"휜문구","name":"휜 문구 · 양끝 별","category":"title","use":"짧은 칭호·순위 (\"☆올해의 한 권☆\", 4~6자). 글자가 위로 휜 원호에 놓이고 양끝에 테두리 별. 흰 명조 + 진회색 선 + 흰 네온, 흐릿→또렷. 말풍선(bub)과 같이 써도 됨","font":"chosun","size":132,"fill":"#ffffff","glows":[[0,0,8,"#ffffff",1],[0,0,18,"#ffffff",1],[0,0,36,"#ffffff",0.95],[0,0,70,"#ffffff",0.8],[0,0,120,"#ffffff",0.55]],"arc":{"step":6.6,"radius":760,"star":{"gap":9.6,"size":96}},"defaultIn":"또렷해짐","defaultY":330,"sample":"올해의 한 권"},{"strokes":[{"color":"#333333","width":2.2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":16},"tracking":-60,"scaleX":100,"id":"속마음-파도","name":"괄호 속마음 · 파도","category":"secondary","use":"괄호 속마음 (\"(다음엔 어디 가지)\"). 통통한 흰 글자 + 진한 선, 글자가 차례로 천천히 일렁임","font":"chaiH","size":76,"fill":"#ffffff","defaultLoop":"글자-파도","defaultY":880,"sample":"(다음엔 어디 가지)"},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-아래박스-레몬","name":"상단 제목 10 · 아랫줄 박스 · 레몬","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 아랫줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"퇴근 후 30분 루틴\n한 달 해본 결과","lineBoxes":[null,{"color":"#2b2522","text":"#f9f9b8"}]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-아래박스-연두","name":"상단 제목 10 · 아랫줄 박스 · 연두","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 아랫줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"퇴근 후 30분 루틴\n한 달 해본 결과","lineBoxes":[null,{"color":"#2b2522","text":"#cef2b8"}]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-아래박스-민트","name":"상단 제목 10 · 아랫줄 박스 · 민트","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 아랫줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"퇴근 후 30분 루틴\n한 달 해본 결과","lineBoxes":[null,{"color":"#2b2522","text":"#b8f2e3"}]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-아래박스-라벤더","name":"상단 제목 10 · 아랫줄 박스 · 라벤더","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 아랫줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"퇴근 후 30분 루틴\n한 달 해본 결과","lineBoxes":[null,{"color":"#2b2522","text":"#d8caf9"}]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-아래박스-분홍","name":"상단 제목 10 · 아랫줄 박스 · 분홍","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 아랫줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"퇴근 후 30분 루틴\n한 달 해본 결과","lineBoxes":[null,{"color":"#2b2522","text":"#fbd5e3"}]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-위박스-레몬","name":"상단 제목 10 · 윗줄 박스 · 레몬","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 윗줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"3년 차 직장인의\n진짜 아침 루틴","lineBoxes":[{"color":"#2b2522","text":"#f9f9b8"},null]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-위박스-연두","name":"상단 제목 10 · 윗줄 박스 · 연두","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 윗줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"3년 차 직장인의\n진짜 아침 루틴","lineBoxes":[{"color":"#2b2522","text":"#cef2b8"},null]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-위박스-민트","name":"상단 제목 10 · 윗줄 박스 · 민트","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 윗줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"3년 차 직장인의\n진짜 아침 루틴","lineBoxes":[{"color":"#2b2522","text":"#b8f2e3"},null]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-위박스-라벤더","name":"상단 제목 10 · 윗줄 박스 · 라벤더","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 윗줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"3년 차 직장인의\n진짜 아침 루틴","lineBoxes":[{"color":"#2b2522","text":"#d8caf9"},null]},{"category":"title","font":"pretendardEB","size":92,"fill":"#ffffff","strokes":[{"color":"#2b2522","width":2}],"bg":null,"shadow":{"color":"#000000","opacity":0.45,"angle":180,"distance":3,"size":0,"blur":14},"tracking":-30,"scaleX":100,"defaultY":230,"defaultIn":"말랑-커짐","id":"제목10-위박스-분홍","name":"상단 제목 10 · 윗줄 박스 · 분홍","use":"2줄 훅 제목. 흰 굵은 고딕 한 줄 + 윗줄만 진갈 박스에 세트색 글자. 줄바꿈으로 두 줄","sample":"3년 차 직장인의\n진짜 아침 루틴","lineBoxes":[{"color":"#2b2522","text":"#fbd5e3"},null]}],"motionGroups":[{"id":"in-normal","name":"등장 · 일반 자막"},{"id":"in-emphasis","name":"등장 · 강조"},{"id":"in-soft","name":"등장 · 감성/혼잣말"},{"id":"loop","name":"유지 중 (반복)"},{"id":"camera","name":"화면 (카메라·배경)"}],"motions":[{"id":"눌렸다-튀어나옴","name":"눌렸다 튀어나옴","group":"in-normal","kind":"in","use":"쇼츠 기본 자막 등장. 살짝 눌렸다 튀어나옴","duration":0.2844,"layers":[{"scale":[[0,100,[0.7549,2.4819,0.0245,-0.2992]],[0.0844,95,[0.01,0.04,0.035,0.3861]],[0.2844,101]]}]},{"id":"살짝-밀려옴","name":"살짝 밀려옴 (왼쪽에서)","group":"in-normal","kind":"in","use":"거의 안 보이게 미세하게 밀려 들어옴, 일반 자막","duration":0.1667,"layers":[{"pos":[[0,[-0.0104,0],[0.3333,0.3333,0,0.6294]],[0.1667,[0,0]]]}]},{"id":"말랑-커짐","name":"말랑 커짐","group":"in-normal","kind":"in","use":"말랑하게 커졌다 자리 잡음","duration":0.2833,"layers":[{"scale":[[0,100,[0.3333,0.1667,0,-0.8864]],[0.0833,120,[0.01,0.0064,0,0.8148]],[0.1333,93,[1,2.1429,0.6667,0.7857]],[0.2833,100]]}]},{"id":"세로-눌려-박힘","name":"세로 눌려 박힘","group":"in-emphasis","kind":"in","use":"강조 단어가 세로로 눌리며 박힘","duration":0.216,"layers":[{"scaleY":[[0,130,[0.01,0.0002,0,0.6485]],[0.216,100]]}]},{"id":"떨어져-한번-튐","name":"떨어져 한 번 튐","group":"in-emphasis","kind":"in","use":"크게 떨어져 박히고 한 번 튐","duration":0.1833,"layers":[{"scaleY":[[0,441,[0.01,0,0,0.9857]],[0.1,100,[1,0,0.99,-1.1189]],[0.1833,105]],"opacity":[[0,49],[0.0833,100]]}]},{"id":"위에서-찍힘","name":"위에서 찍힘","group":"in-emphasis","kind":"in","use":"도장 찍듯 위에서 쾅","duration":0.1333,"layers":[{"scaleY":[[0,441,[0.01,0,0,0.9809]],[0.1333,100]],"opacity":[[0,49],[0.0833,100]]}]},{"id":"옆에서-꽂힘","name":"옆에서 꽂힘","group":"in-emphasis","kind":"in","use":"옆에서 빠르게 날아와 꽂힘","duration":0.2833,"layers":[{"pos":[[0,[0.3354,0],[1,0,0.99,0.8104]],[0.1833,[0.3296,0],[0.01,0.0018,0,0.9862]],[0.2833,[0,0]]]}]},{"id":"계속-떨림","name":"계속 떨림","group":"loop","kind":"loop","use":"긴장, 추위, 당황","duration":1.1243,"layers":[{"pos":[[0,[0,0]],[0.0432,[-0.0052,-0.0046]],[0.0865,[-0.0104,-0.0046]],[0.1297,[-0.0026,0.0139]],[0.173,[0,0]],[0.2162,[0.0026,0.0046]],[0.2595,[0,0.0139]],[0.3027,[-0.0078,-0.0046]],[0.3459,[-0.0078,0.0019]],[0.3892,[0,0]],[0.4324,[-0.0052,-0.0046]],[0.4757,[-0.0104,-0.0046]],[0.5189,[-0.0026,0.0139]],[0.5622,[0.0026,0]],[0.6054,[-0.0026,0.0046]],[0.6486,[0,0.0139]],[0.6919,[-0.0078,-0.0046]],[0.7351,[0,0]],[0.7784,[-0.0052,-0.0046]],[0.8216,[-0.0104,-0.0046]],[0.8649,[-0.0026,0.0139]],[0.9081,[0,0]],[0.9514,[0.0026,0.0046]],[0.9946,[0,0.0139]],[1.0378,[-0.0078,-0.0046]],[1.0811,[-0.0078,0.0019]],[1.1243,[0,0]]]}]},{"id":"박자-기울기","name":"박자 기울기","group":"loop","kind":"loop","use":"귀여운 리듬, 신남","duration":1.45,"layers":[{"rotation":[[0,0,[0.3333,0.3333,0,0.987]],[0.1603,10,[1,0,0.6667,0.9137]],[0.5302,-10,[0.3333,0.0719,0,0.9875]],[0.8385,10,[1,0,0.6667,0.9396]],[1.0974,-10,[0.3333,0.1645,0.6667,0.8333]],[1.45,0]]}]},{"id":"떠다님","name":"떠다님","group":"loop","kind":"loop","use":"여유, 몽환, 오래 떠 있는 제목","duration":1.1116,"layers":[{"pos":[[0,[0,0],[0.3333,0,0.6667,1]],[0.6905,[0,0.0139],[0.1667,0.2569,0.6667,1]],[1.1116,[0,0],[0.1667,0,0.6667,1]]]}]},{"id":"미세-흔들","name":"미세 흔들","group":"loop","kind":"loop","use":"말하는 동안 살아있게 미세하게","duration":2,"layers":[{"scale":[[0,100,[0.3333,0.1667,0.6667,0.6667]],[0.25,101,[0.3333,0.1111,0.6667,0.9444]],[0.5,98,[0.3333,0.0417,0.6667,0.7917]],[0.75,102,[0.3333,0.8333,0.6667,0.5]],[1,103,[0.3333,0.125,0.6667,0.9167]],[1.25,99,[0.3333,0.1667,0.6667,0.9167]],[1.5,101,[0.3333,0.0556,0.6667,0.9444]],[1.75,98,[0.3333,0.0833,0.6667,0.9167]],[2,100,[0.3333,0.0556,0.6667,1]]]}]},{"id":"확대-120","name":"확대 120%","group":"camera","kind":"emphasis","use":"말 강조할 때 화면 줌 (10프레임)","duration":0.1667,"layers":[{"scale":[[0,100],[0.1667,120]]}]},{"id":"급확대-150-170","name":"급확대 150→170","group":"camera","kind":"emphasis","use":"충격, 리액션 순간","duration":0.05,"layers":[{"scale":[[0,150],[0.05,170]]}]},{"id":"느린-확대","name":"느린 확대","group":"camera","kind":"emphasis","use":"몰입, 진지한 순간","duration":2,"layers":[{"scale":[[0,100,[0.4063,0.1023,0.3054,0.7147]],[2,150]]}]},{"id":"천천히-당겼다-딱","name":"천천히 당겼다 딱","group":"camera","kind":"emphasis","use":"긴장감 쌓다가 펀치라인","duration":3.5667,"layers":[{"scale":[[0,100],[3.55,105],[3.5667,110,"hold"]]}]},{"id":"빨려듦","name":"빨려듦","group":"camera","kind":"emphasis","use":"확 빨려 들어가는 느낌","duration":0.4333,"layers":[{"scale":[[0,100,[0.3333,0.3333,0,0.9055]],[0.4333,450]]},{"pos":[[0,[0,0],[0.3333,0.1397,0.6667,1]],[0.1,[-0.0135,-0.097],[0.3333,0.1665,0.6667,1]],[0.3333,[-1.238,-0.388],[0.4428,0.722,0.6667,1]],[0.4333,[-0.726,-0.388]]]}]},{"id":"화면-흔들","name":"화면 흔들","group":"camera","kind":"emphasis","use":"쾅 하는 순간 화면 흔들","duration":0.1667,"layers":[{"pos":[[0,[0,0],[0.3333,0.2382,0.6667,0.2217]],[0.0333,[-0.026,0],[0.3333,0.6841,0.6667,0.3159]],[0.0667,[-0.026,0.0296],[0.3333,0.2569,0.6667,0.9214]],[0.0833,[0,0],[0.3333,0.1356,0.6667,0.4638]],[0.1167,[-0.0413,-0.0197],[0.3333,0.6593,0.6667,0.7108]],[0.15,[-0.008,-0.0031],[0.3333,0.6282,0.6667,-0.2585]],[0.1667,[0,0]]],"scale":[[0,100,[0.3333,0.1667,0.6667,1]],[0.0833,120,[0.3333,0,0.6667,0.7917]],[0.1667,100]]}]},{"id":"빠른-축소","name":"빠른 축소","group":"camera","kind":"emphasis","use":"장면 시작, 상황 공개","duration":0.7144,"layers":[{"scaleY":[[0,350,[0.1773,0.5342,0.0628,0.9943]],[0.7144,100]]}]},{"id":"확대-140-컷","name":"확대 140% (컷)","group":"camera","kind":"emphasis","use":"펀치라인·리액션 단어와 같이. 컷 한 번에 1.4배 → 0.8초 뒤 원래대로","duration":0.8,"layers":[{"scale":[[0,140,"hold"],[0.8,100]]}]},{"id":"원형-조명","name":"원형 조명","group":"camera","kind":"emphasis","fx":"spotlight","spot":{"cx":50,"cy":33,"r":470,"soft":170,"dim":0.86,"fade":0.2},"use":"화면녹화에서 볼 곳 하나. 0.2초 동안 바깥이 어두워지며 원형만 남고(spotlightStyle) 2프레임 만에 130% 줌인(볼 곳이 위쪽이면 아래로 10% 같이 이동), 컷까지 유지. 자막은 어둡게 안 함","duration":1.3,"layers":[{"scale":[[0,100,"hold"],[0.2,100,[0.2,0.8,0.3,1]],[0.27,130]],"pos":[[0,[0,0],"hold"],[0.2,[0,0],[0.2,0.8,0.3,1]],[0.27,[0,0.105]]]}]},{"id":"가운데서-열림","name":"가운데서 열림","group":"in-emphasis","kind":"in","use":"챕터 제목. 가운데 한 줄에서 좌우로 열리며 드러남","duration":0.5,"layers":[{"cropL":[[0,50,[0.2,0.8,0.3,1]],[0.5,0]],"cropR":[[0,50,[0.2,0.8,0.3,1]],[0.5,0]],"opacity":[[0,0],[0.04,100]]}]},{"id":"부드럽게-나타남","name":"부드럽게 나타남 (0.3초)","group":"in-soft","kind":"in","use":"종이가 펴진 자리에 제목을 부드럽게 바꿔 올릴 때","duration":0.3,"layers":[{"opacity":[[0,0],[0.3,100]]}]},{"id":"왼쪽-스며듦","name":"왼쪽 스며듦","group":"in-normal","kind":"in","use":"왼쪽에서 살짝 밀려오며 부드럽게 나타남 (감성 강조 등)","duration":0.5,"layers":[{"pos":[[0,[-0.05,0],[0.2,0.8,0.4,1]],[0.5,[0,0]]],"opacity":[[0,0],[0.3,100]]}]},{"id":"커지며-나타남","name":"커지며 나타남 (0.13초)","group":"in-emphasis","kind":"in","use":"도입부 큰 제목. 55%에서 0.13초 만에 커지며 나타남, 넘침 없음. 제목 7과 같이","duration":0.13,"layers":[{"scale":[[0,55,[0.2,0.8,0.3,1]],[0.13,100]],"opacity":[[0,0,[0.2,0.8,0.3,1]],[0.13,100]]}]},{"id":"글자마다-톡","name":"글자마다 톡","group":"in-emphasis","kind":"in","use":"도입부 2줄 훅. 글자마다 30%→100% 로 0.08초, 다음 글자는 0.035초 뒤, 여러 줄이 동시에 진행. 넘침 없음. 제목 8과 같이","duration":0.45,"charPop":{"from":30,"dur":0.08,"stagger":0.035,"at":0.03},"layers":[]},{"id":"네온-써짐-이중선","name":"네온 써짐 → 이중선","group":"in-emphasis","kind":"in","fx":"sparkle","use":"도입부 \"(A vs B)\" 훅. 괄호가 먼저 뜨고 0.1초부터 0.25초 동안 왼쪽부터 네온으로 써지며 끝에 반짝이 가루, 0.35초부터 0.3초 동안 네온이 빠지고 스타일의 외곽선으로 굳음. 제목 9와 같이","duration":0.65,"neon":{"at":0.1,"write":0.25,"settle":0.3,"sparkles":18,"linger":0.4,"lighten":0.45},"layers":[]},{"id":"흐림-걷히며-박힘","name":"흐림 걷히며 박힘 (0.15초)","group":"in-emphasis","kind":"in","use":"큰 도장 글자. 115%에서 흐림이 걷히며 제자리","duration":0.15,"layers":[{"scale":[[0,115,[0.2,0.8,0.3,1]],[0.15,100]],"blur":[[0,6,[0.2,0.8,0.3,1]],[0.15,0]],"opacity":[[0,0],[0.05,100]]}]},{"id":"크게서-제자리","name":"크게서 제자리 (160% → 100%)","group":"in-emphasis","kind":"in","use":"반짝이 리액션. 0.08초 뒤 160%·흐림에서 0.28초 만에 제자리","duration":0.36,"layers":[{"scale":[[0,160],[0.08,160,[0.2,0.8,0.3,1]],[0.36,100]],"blur":[[0,10],[0.08,10,[0.2,0.8,0.3,1]],[0.36,0]],"opacity":[[0,0],[0.08,0],[0.18,100]]}]},{"id":"세로-눌림-늘어남","name":"세로 눌림 ↔ 늘어남","group":"in-emphasis","kind":"in","use":"큰 결론. 세로 70→125→92→104→100%, 가로는 반대로 118→88→104→98→100%, 0.38초","duration":0.38,"layers":[{"scaleY":[[0,100,[0.37,0,0.63,1]],[0.06,70,[0.37,0,0.63,1]],[0.14,125,[0.37,0,0.63,1]],[0.22,92,[0.37,0,0.63,1]],[0.3,104,[0.37,0,0.63,1]],[0.38,100]],"scaleX":[[0,100,[0.37,0,0.63,1]],[0.06,118,[0.37,0,0.63,1]],[0.14,88,[0.37,0,0.63,1]],[0.22,104,[0.37,0,0.63,1]],[0.3,98,[0.37,0,0.63,1]],[0.38,100]]}]},{"id":"박스-부풀기","name":"박스 부풀기 (40% → 104% → 100%)","group":"in-emphasis","kind":"in","use":"흰 박스 한마디. 0.3초","duration":0.3,"layers":[{"scale":[[0,40,[0.2,0.8,0.3,1]],[0.21,104,[0.37,0,0.63,1]],[0.3,100]],"opacity":[[0,0],[0.06,100]]}]},{"id":"또렷해짐","name":"또렷해짐 (0.2초)","group":"in-soft","kind":"in","use":"휜 문구. 흐림 10 → 0","duration":0.2,"layers":[{"opacity":[[0,0,[0.2,0.8,0.3,1]],[0.2,100]],"blur":[[0,10,[0.2,0.8,0.3,1]],[0.2,0]]}]},{"id":"글자-파도","name":"글자 파도","group":"loop","kind":"loop","use":"괄호 속마음. 글자마다 차례로 위아래 12px, 1초에 0.7번","duration":0,"layers":[{"waveH":12,"waveW":800,"waveDir":90,"waveSpeed":0.7,"wavePhase":0,"waveType":0}]},{"id":"박자-튀기","name":"박자 튀기","group":"loop","kind":"loop","use":"신남·아하: 리듬 맞춰 통통 튀어오름 (0.7초 주기, 쉬는 박자 포함)","duration":0.7,"layers":[{"pos":[[0,[0,0],[0.2,0.9,0.5,1]],[0.14,[0,-0.0125],[0.5,0,0.8,0.3]],[0.3,[0,0]],[0.7,[0,0]]],"scaleY":[[0,100],[0.14,103],[0.3,97,[0.3,0,0.7,1]],[0.4,100],[0.7,100]]}]},{"id":"늘었다-눌림","name":"늘었다 눌림","group":"loop","kind":"loop","use":"탄력·속도: 가로로 늘었다 세로로 눌렸다 (0.5초)","duration":0.5,"layers":[{"scaleX":[[0,100],[0.125,108],[0.25,100],[0.375,94],[0.5,100]],"scaleY":[[0,100],[0.125,93],[0.25,100],[0.375,106],[0.5,100]]}]}],"transitions":[{"id":"crossDissolve","name":"교차 디졸브","spec":{"type":"dissolve"},"duration":0.5,"use":"시간 경과, 같은 장소 다른 시간. 남발 금지"},{"id":"dipToBlack","name":"검정으로 물들이기","spec":{"type":"dip","color":"#000"},"duration":0.8,"use":"챕터 끝, 하루 끝, 무거운 전환"},{"id":"dipToWhite","name":"흰색으로 물들이기","spec":{"type":"dip","color":"#fff"},"duration":0.6,"use":"회상, 꿈, 밝은 반전"},{"id":"flash","name":"플래시","spec":{"type":"flash"},"duration":0.3,"use":"찰칵, 번쩍, 비트 맞춘 컷"},{"id":"pushLeft","name":"밀기 ←","spec":{"type":"push","dx":1,"dy":0},"duration":0.4,"use":"다음 항목으로 넘기기 (리스트형)"},{"id":"pushUp","name":"밀기 ↑","spec":{"type":"push","dx":0,"dy":1},"duration":0.4,"use":"세로 영상 다음 장면, 스크롤 느낌"},{"id":"whipLeft","name":"휙 넘기기 ←","spec":{"type":"push","dx":1,"dy":0,"whip":true},"duration":0.3,"use":"빠른 전환, 장소 이동"},{"id":"whipUp","name":"휙 넘기기 ↑","spec":{"type":"push","dx":0,"dy":1,"whip":true},"duration":0.3,"use":"세로 영상 빠른 전환"},{"id":"slideLeft","name":"슬라이드 ←","spec":{"type":"slide","dx":1,"dy":0},"duration":0.4,"use":"자료 화면 덮어 올리기"},{"id":"slideUp","name":"슬라이드 ↑","spec":{"type":"slide","dx":0,"dy":1},"duration":0.4,"use":"카드·자료 위로 올라오기"},{"id":"wipeRight","name":"닦아내기 →","spec":{"type":"wipe","dir":"l"},"duration":0.5,"use":"Before → After 비교"},{"id":"iris","name":"조리개 원형","spec":{"type":"iris"},"duration":0.6,"use":"레트로, 집중"},{"id":"crossZoom","name":"줌 전환","spec":{"type":"crossZoom"},"duration":0.5,"use":"빨려 들어가는 장면 이동, 텐션"},{"id":"zoomIn","name":"확대하며 등장","spec":{"type":"zoomIn"},"duration":0.4,"use":"다음 장면이 튀어나오듯"},{"id":"zoomOutBlur","name":"줌아웃 블러 착지","spec":{"type":"zoomOutBlur","from":1.35,"blur":14,"origin":"50% 20%"},"duration":0.43,"use":"화면녹화 확대 → 다른 부분. 컷 하자마자 뒤 장면이 135%·흐림에서 0.43초 만에 제자리 (처음·끝 느리게)"},{"id":"foldSqueeze","name":"가로 접힘 전환","spec":{"type":"foldSqueeze"},"duration":0.8,"use":"마스코트 컷끼리. 앞 장면이 가운데로 가로로 접혀(0.4초) 사라지고 뒤 장면이 펼쳐짐(0.4초), 뒤는 검정"}],"cutPairs":[],"charAnims":[{"id":"fadeUp","name":"페이드 업","use":"감성 문장 한 글자씩","loop":false,"defaults":{"charDur":0.35,"stagger":0.04,"order":"forward"}},{"id":"bounce","name":"바운스","use":"신나는 제목","loop":false,"defaults":{"charDur":0.6,"stagger":0.05,"order":"forward"}},{"id":"stairstep","name":"계단식","use":"뚝뚝 끊기는 레트로","loop":false,"defaults":{"charDur":0.3,"stagger":0.05,"order":"forward"}},{"id":"jump","name":"순차 점프","use":"귀여운 강조 (이미 떠 있는 글자)","loop":false,"defaults":{"charDur":0.35,"stagger":0.06,"order":"forward"}},{"id":"blur","name":"블러 텍스트","use":"영화 타이틀","loop":false,"defaults":{"charDur":0.4,"stagger":0.04,"order":"forward"}},{"id":"fillWipe","name":"색 채우기","use":"노래방 자막처럼 색이 차오름","loop":false,"defaults":{"charDur":0.2,"stagger":0.05,"order":"forward","color2":"#ffe14d"}},{"id":"pop","name":"글자 팝","use":"예능 제목, 리액션","loop":false,"defaults":{"charDur":0.3,"stagger":0.04,"order":"forward"}},{"id":"typewriter","name":"타자기","use":"검색창, 칩, 괄호 자막, 댓글. 글자당 0.07초","loop":false,"defaults":{"charDur":0.01,"stagger":0.07,"order":"forward"}},{"id":"blink","name":"글자 깜빡 조립","use":"이름·제목 글자가 무작위 순서로 검정→회색→흰색 깜빡이며 0.27초에 조립","loop":false,"defaults":{"charDur":0.1,"stagger":0.03,"order":"random"}},{"id":"quickType","name":"빠른 타자기","use":"제목이 0.35~0.4초 만에 다 써짐(글자당 0.03초). 반짝 내려앉기 모션과 같이","loop":false,"defaults":{"charDur":0.01,"stagger":0.03,"order":"forward"}},{"id":"karaoke","name":"카라오케","use":"말한 어절부터 회색 → 흰색, 어절당 0.18초. 카라오케 박스 스타일과 같이","loop":false,"defaults":{"charDur":0.01,"stagger":0.18,"order":"forward","unit":"word","color0":"#8a8f99","color2":"#ffffff"}},{"id":"rotateIn","name":"회전 등장","use":"역동적인 제목","loop":false,"defaults":{"charDur":0.4,"stagger":0.04,"order":"forward"}},{"id":"dropIn","name":"위에서 떨어지기","use":"하나씩 떨어지는 단어","loop":false,"defaults":{"charDur":0.35,"stagger":0.04,"order":"forward"}},{"id":"quiver","name":"떨림 (반복)","use":"공포, 추위, 긴장","loop":true,"defaults":{"charDur":0.3,"stagger":0,"order":"forward"}},{"id":"wave","name":"물결 (반복)","use":"노래, 흥얼거림","loop":true,"defaults":{"charDur":0.3,"stagger":0,"order":"forward"}}],"elements":[{"id":"draw-x","name":"손그림 X","type":"stroke","viewBox":"0 0 100 100","paths":["M18 16 C 40 40, 62 62, 84 86","M84 14 C 62 38, 40 62, 16 86"],"color":"#e5322f","width":9,"duration":0.13,"use":"틀린 말·\"~가 아니라\" 위에 두 획. strokeSVG(el, t)"},{"id":"draw-ellipse","name":"손그림 타원","type":"stroke","viewBox":"0 0 220 90","paths":["M36 70 C 4 52, 14 12, 108 8 C 196 4, 216 36, 206 56 C 194 80, 96 86, 30 64"],"color":"#ffffff","width":4,"duration":0.27,"use":"숫자·자막 문장을 한 바퀴 동그라미 (흰색 또는 노랑 #f6f06a). 끝이 살짝 겹치게"},{"id":"check","name":"체크 그려지기","type":"stroke","viewBox":"0 0 100 100","disc":{"cx":50,"cy":50,"r":46,"color":"#ffffff"},"paths":["M27 52 L43 68 L74 35"],"color":"#2dbe60","width":11,"delay":0.18,"duration":0.26,"use":"해결·완료 순간. 흰 원이 먼저 뜨고 0.18초 뒤 초록 체크가 0.26초에 그어짐"},{"id":"scribble","name":"빨간 낙서 동그라미 (반복)","type":"stroke","viewBox":"0 0 240 120","paths":["M40 70 C 10 40, 60 12, 130 14 C 210 16, 232 50, 214 78 C 196 104, 100 110, 52 92 C 30 84, 24 70, 40 60","M36 64 C 14 34, 70 8, 140 12 C 214 18, 236 58, 210 84 C 186 106, 92 112, 46 88","M46 76 C 16 52, 50 18, 124 18 C 200 20, 226 46, 220 74 C 210 100, 120 112, 60 98 C 36 90, 30 74, 44 64"],"marks":[["M84 -44 L86 -14 M76 -22 L86 -14 L94 -24","M122 -50 L120 -18 M112 -26 L120 -18 L128 -28","M160 -44 L156 -14 M148 -22 L156 -14 L164 -24"],["M82 -46 L85 -16 M75 -25 L85 -16 L93 -26","M124 -48 L121 -16 M113 -24 L121 -16 L130 -26","M162 -46 L157 -16 M149 -24 L157 -16 L165 -26"],["M86 -42 L84 -12 M76 -20 L84 -12 L92 -22","M120 -52 L122 -20 M114 -28 L122 -20 L130 -30","M158 -42 L158 -12 M150 -20 L158 -12 L166 -22"]],"color":"#f50000","width":6,"loop":{"step":0.3,"period":1.2},"use":"누를 버튼·핵심을 계속 가리킬 때. 0.3초마다 한 겹씩 3겹까지 겹쳐 그려지고 0.3초 비었다 반복, 위 화살표가 떨림"},{"id":"curve-arrow","name":"손그림 곡선 화살표","type":"stroke","viewBox":"0 0 200 140","paths":["M186 18 C 150 10, 70 20, 40 96","M26 70 L40 98 L66 82"],"durations":[0.09,0.04],"color":"#ffffff","width":5,"duration":0.13,"use":"스크린샷을 가리킴. 0.07초 뒤 시작해 0.13초에 그려짐"},{"id":"up-arrow","name":"상승 그래프 화살표","type":"stroke","viewBox":"0 0 300 200","gradient":["#e8323c","#ff6b8a"],"linear":true,"paths":["M20 180 L90 120 L130 150 L210 60 L270 26","M236 20 L272 24 L262 60"],"durations":[0.75,0.07],"color":"#e8323c","width":16,"duration":0.82,"use":"숫자 대비(330 → 560만) 사이에 0.8초 동안 일정 속도로 그려지는 지그재그 화살표"},{"id":"paper-crumple","name":"종이 펴짐","type":"clip","src":"assets/paper-crumple.webm","w":1080,"h":570,"dur":5,"local":true,"fps":6,"segments":{"unfold":[[3,4.17]],"flat":[[4.17,5]]},"use":"구겨진 종이 덩어리가 펴지며 글자 종이가 되는 연출(제목4). 클립에 fit 으로 글자 종이 sub 의 id 를 적으면 펴진 사각형이 그 종이의 위치·크기에 자동으로 맞음. 1초 6장 스톱모션이라 뚝뚝 끊기는 게 정상. 사용 구간: from 3.0, srcDur 1.17","flat":{"w":728,"h":440}},{"id":"n-focus-lines","name":"집중선 (직접 제작)","situation":"강조","type":"clip","src":"assets/꾸밈/n-focus-lines.webm","w":1080,"h":1920,"dur":2.3,"loop":true,"local":true,"source":"직접 제작 (코드로 그림: 가는 선+굵은 선 혼합, 30% 끊김, 초당 10번 번쩍임)","use":"놀람·강조 순간. 화면 전체에 덮음(w 1080, x 540, y 960). 강조 자막 + 확대-120과 같이"},{"id":"n-spot-circle","name":"검정 하이라이트 (중앙 원형)","situation":"강조","type":"clip","src":"assets/꾸밈/n-spot-circle.webm","w":2160,"h":3840,"dur":1,"loop":true,"local":true,"source":"직접 제작 (바깥 85% 검정, 지름 660 원형 구멍, 번짐 100)","use":"가운데 한 곳에 시선 모으기. 2배 크기 캔버스라 구멍 위치는 x·y로 옮겨도 가장자리가 비지 않음. 크기는 w로 조절(w 2160 = 지름 660)"}],"rules":["효과는 말의 박자에 붙인다. 자막 등장 = 그 말이 시작되는 프레임, 강조 모션 = 강조 단어가 발음되는 프레임. 오디오 파형·단어 타임스탬프 기준으로 맞춘다.","일반 자막은 모션 없이 컷으로 바꾸거나, 눌렸다-튀어나옴·살짝-밀려옴(0.17~0.28초)만 쓴다. 0.5초 페이드 인/아웃을 일반 자막에 쓰는 게 AI 티의 1순위.","이징은 키트의 베지어 값을 그대로 쓴다. 기본 ease-in-out이나 linear로 바꾸지 않는다. 박히는 모션은 초반에 거의 다 움직이고 끝에서 멈춘다.","한 화면에 강조는 1개. 강조형 자막을 연속 두 문장에 쓰지 않는다. 강조는 영상 전체 문장의 10~20%.","장면 전환(디졸브·줌 등)은 영상 전체에서 2~4번. 토킹 점프컷은 그냥 컷으로 처리한다.","확대-120은 강조 문장에 맞춰 3~5문장에 한 번. 다음 컷에서 원래 크기로 돌아온다. 확대 상태를 오래 유지하지 않는다.","반복 모션(떨림·기울기·파도)은 그 감정이 있는 대사 동안만.","일반 자막은 퇴장 모션 없이 다음 자막으로 바로 교체한다. 퇴장 모션은 강조·감성·혼잣말에만 쓴다.","혼잣말형은 메인 자막보다 작게(70~85%), 하단 중앙을 피해 인물 옆에 둔다. 손글씨 폰트로 힘을 뺀다.","자막 위치는 고정한다. 일반 자막은 항상 같은 높이(세로 영상은 아래 35% 안전영역 위), 제목은 위 14% 아래.","강조 모션에는 효과음을 붙인다. 박힘 = 뽁/팝 소리, 찍힘·떨어짐 = 타격음, 화면 흔들 = 붐, 휙 전환 = 휙. 소리 없는 강조 모션은 어색하다.","글자 단위 애니메이션은 제목·훅에만, 영상 하나에 1~2번만 쓴다.","색은 영상 하나에 강조색 1~2개만 쓴다(예: 노랑 강조 + 빨강 박스). 스타일 섞어 쓰기는 카테고리당 1개.","말자막(일반 자막)은 얼굴(턱) 아래, 가슴 높이에 둔다. 꾸밈 요소는 얼굴 크기를 기준으로 키운다(fit.face = 얼굴 폭의 몇 배) — 원본 1080 크기 그대로 쓰지 않는다.","말하는 영상: 말자막은 2~3어절 묶음을 한 번에, 다음 묶음 첫 단어의 실제 발음 프레임에 즉시 교체. 한 단어씩 바꾸기·단어 누적은 쓰지 않는다. 자막 높이는 영상 내내 고정(그래픽 자리를 위에 비워 둠).","말자막이 박스형이면 보조자막·라벨은 박스 없이(메인 색 글자 + 검정 테두리). 테두리는 검정 1~2px, 흰 테두리는 쓰지 않는다. 한 화면 색은 흰색 + 메인 색 하나.","여러 줄 강조는 위→아래 말하는 순서대로 아래에 붙인다(빈자리를 먼저 만들지 않음). 박스 자막 안에 형광펜 박스를 또 칠하지 않는다.","화면 효과(원형 조명·화면 흔들·느린 확대)는 문장 의미에 하나씩, 영상당 3~5번. 원본이 이미 줌하는 구간엔 화면 확대를 넣지 않는다."],"colorCombos":[{"id":"lavender-pop","name":"라벤더 팝","bg":["#c9b6ea","#a98fd8"],"ink":"#3a1d4f","main":"#ff4fa3","sub":"#f6f06a","light":"#fff4fa","box":"#2a1838","when":"은은한 보라 배경"},{"id":"cream-coral","name":"크림 코랄","bg":["#f3e6d3","#e6cfb2"],"ink":"#4a2a1a","main":"#ff6b4a","sub":"#ffc93c","light":"#fff8ef","box":"#3a2418","when":"베이지·크림 배경"},{"id":"mint-navy","name":"민트 네이비","bg":["#cdeee9","#9fd8d0"],"ink":"#13294b","main":"#1fb5a7","sub":"#ffe066","light":"#f2fffd","box":"#13294b","when":"하늘·민트 배경"}],"palettes":[{"id":"vlog-mint","name":"민트·크림·코랄","mood":"브이로그·일상·뷰티, 산뜻하게","source":"브이로그 조합1","colors":{"title":"#FAF3DD","base":"#FAF3DD","point":"#B8F2E6","accent":"#FFA69E","ink":"#3A2A22"},"derived":["ink"]},{"id":"vlog-butter","name":"노랑·머스타드·주황","mood":"브이로그·일상, 따뜻하게","source":"브이로그 조합2","colors":{"title":"#F2F3AE","base":"#F2F3AE","point":"#EDD382","accent":"#FC9E4F","ink":"#4A2E14"},"derived":["ink"]},{"id":"travel-sunny","name":"노랑·주황·민트","mood":"여행·맛집, 밝은 낮","source":"여행/맛집 조합1","colors":{"title":"#F4D06F","base":"#FFFFFF","point":"#9DD9D2","accent":"#FF8811","ink":"#3A2410"},"derived":["base","ink"]},{"id":"travel-navy","name":"네이비·크림·노랑","mood":"여행·맛집, 차분한 밤","source":"여행/맛집 조합2","colors":{"title":"#F4D35E","base":"#FAF0CA","point":"#FAF0CA","accent":"#F4D35E","ink":"#0D3B66"},"derived":[]},{"id":"info-lime","name":"딥틸·네온라임·코랄","mood":"정보·팁, 대비 강하게","source":"정보성 조합1","colors":{"title":"#E0FF4F","base":"#FFFFFF","point":"#E0FF4F","accent":"#FF6663","ink":"#00272B"},"derived":["base"]},{"id":"info-amber","name":"레드오렌지·네이비·앰버","mood":"정보·팁·홍보, 신뢰감","source":"정보성 조합2","colors":{"title":"#F3A712","base":"#FFFFFF","point":"#F3A712","accent":"#E4572E","ink":"#29335C"},"derived":["base"]},{"id":"cute-pink","name":"연핑크·연노랑","mood":"귀엽고 말랑하게","source":"폰트+색 조합 영상 (bootzy + homemade apple)","colors":{"title":"#FFDDDD","base":"#FFFFFF","point":"#FFDDDD","accent":"#F6FFAD","ink":"#5A2A35"},"derived":["base","ink"]},{"id":"elegant-blue","name":"흰·연하늘","mood":"우아하게, 감성·튜토리얼","source":"폰트+색 조합 영상 (pinyon script + awesome serif)","colors":{"title":"#FFFFFF","base":"#FFFFFF","point":"#C4DAFF","accent":"#C4DAFF","ink":"#1C2A44"},"derived":["ink"]},{"id":"trendy-lime","name":"네온라임·크림","mood":"힙하게, 정보·리뷰","source":"폰트+색 조합 영상 (pixelon + alte haas)","colors":{"title":"#D0E717","base":"#FAF9E6","point":"#D0E717","accent":"#D0E717","ink":"#1A1A1A"},"derived":["ink"]},{"id":"retro-red","name":"레드오렌지·흰","mood":"강하게, 레트로·홍보","source":"폰트+색 조합 영상 (moonshine + oskon)","colors":{"title":"#ED4E0F","base":"#FFFFFF","point":"#ED4E0F","accent":"#ED4E0F","ink":"#1A0A05"},"derived":["ink"]}],"edition":"full"}

// ───────── 편집 키트 런타임 ─────────
// 프레임워크 공용: Remotion(useCurrentFrame) · HyperFrames(GSAP onUpdate) · 일반 HTML 모두 같은 함수 사용.
// 시간 t는 '효과 시작 기준 초'. 좌표 단위는 KIT.units 참고.

const clamp01 = (x) => Math.min(1, Math.max(0, x))

function bezierY(cp, x) {
  const [x1, y1, x2, y2] = cp
  let t = x
  for (let i = 0; i < 8; i++) {
    const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x
    const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t
    if (Math.abs(cx) < 1e-5 || Math.abs(d) < 1e-6) break
    t = clamp01(t - cx / d)
  }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3
}

/** 키 배열 [[t, v, ease], ...] 평가. ease: [x1,y1,x2,y2] | 'hold' | undefined(선형) */
function evalKeys(keys, t) {
  if (!Array.isArray(keys[0])) return keys // 고정값
  if (t <= keys[0][0]) return keys[0][1]
  const last = keys[keys.length - 1]
  if (t >= last[0]) return last[1]
  for (let j = 0; j < keys.length - 1; j++) {
    const [ta, va, ea] = keys[j]
    const [tb, vb] = keys[j + 1]
    if (t > tb) continue
    if (ea === 'hold') return va
    const x = (t - ta) / Math.max(1e-6, tb - ta)
    const u = Array.isArray(ea) ? bezierY(ea, x) : x
    return Array.isArray(va) ? va.map((a, n) => a + (vb[n] - a) * u) : va + (vb - va) * u
  }
  return last[1]
}

const num = (v, d) => (typeof v === 'number' ? v : Array.isArray(v) ? v[0] : d)

export const identity = () => ({ dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, opacity: 1, blur: 0, skewX: 0, crop: [0, 0, 0, 0], swivel: 0, tilt: 0, brightness: 1 })

/** 모션 하나를 효과 시작 기준 t초에서 평가 → 상태값.
 *  opts.duration: 길이를 바꿔 늘이거나 줄일 때(초). loop 모션은 길이를 넘으면 반복. */
export function sampleMotion(motion, t, opts = {}) {
  const D = motion.duration
  const want = opts.duration ?? D
  let lt = t
  if (D > 0) {
    if (motion.kind === 'loop') lt = ((t % want) + want) % want * (D / want)
    else lt = Math.min(Math.max(t, 0), want) * (D / want)
  }
  if (motion.posterize) lt = Math.floor(lt * motion.posterize) / motion.posterize
  const st = identity()
  for (const L of motion.layers) {
    const g = (k, d) => (L[k] === undefined ? d : num(evalKeys(L[k], lt), d))
    if (L.pos) { const p = evalKeys(L.pos, lt); st.dx += p[0]; st.dy += p[1] }
    const sc = g('scale', 100) / 100
    st.sx *= sc * (g('scaleX', 100) / 100)
    st.sy *= sc * (g('scaleY', 100) / 100)
    st.rot += g('rotation', 0)
    st.opacity *= g('opacity', 100) / 100
    st.skewX += g('skew', 0)
    st.blur += g('blur', 0)
    st.swivel += g('swivel', 0)
    st.tilt += g('tilt', 0)
    st.brightness *= g('brightness', 100) / 100
    if (L.glow) st.glow = g('glow', 0)
    if (L.radius) st.radius = g('radius', 0)
    st.crop = [st.crop[0] + g('cropL', 0), st.crop[1] + g('cropT', 0), st.crop[2] + g('cropR', 0), st.crop[3] + g('cropB', 0)]
    if (L.dirBlurLen) st.dirBlur = { len: g('dirBlurLen', 0), dir: g('dirBlurDir', 0) }
    if (L.waveH || L.waveW)
      st.wave = { h: g('waveH', 10), w: g('waveW', 40), dir: g('waveDir', 90), type: g('waveType', 0), phase: g('wavePhase', 0) + t * 360 * g('waveSpeed', 1) }
    if (L.dispAmount)
      st.displace = { amount: g('dispAmount', 50), size: g('dispSize', 100), complexity: g('dispComplexity', 1), evolution: g('dispEvolution', 0) }
    if (L.shadowDist) {
      st.shadows = st.shadows || []
      st.shadows.push({ color: L.shadowColor || '#000000', opacity: g('shadowOpacity', 50) / 100, dir: g('shadowDir', 135), dist: g('shadowDist', 5), soft: g('shadowSoft', 0) })
    }
  }
  return st
}

/** 여러 상태 합치기 (등장 + 반복 + 퇴장을 겹칠 때) */
export function combine(a, b) {
  return {
    ...a, ...b,
    dx: a.dx + b.dx, dy: a.dy + b.dy, sx: a.sx * b.sx, sy: a.sy * b.sy, rot: a.rot + b.rot,
    opacity: a.opacity * b.opacity, blur: a.blur + b.blur, skewX: a.skewX + b.skewX,
    swivel: a.swivel + b.swivel, tilt: a.tilt + b.tilt, brightness: (a.brightness ?? 1) * (b.brightness ?? 1),
    crop: a.crop.map((c, i) => c + b.crop[i]),
    shadows: [...(a.shadows || []), ...(b.shadows || [])],
  }
}

const hexA = (hex, a) => {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

/** 상태 → CSS 스타일 객체 (camelCase: React style에 바로, DOM은 applyStyle 사용)
 *  W,H = 프레임 크기(px). filterId: 뒤틀기용 SVG 필터 id(선택). */
export function stateToStyle(st, W = 1080, H = 1920, filterId) {
  const k = Math.min(W, H) / 1080
  const tf = [`translate(${st.dx * W}px, ${st.dy * H}px)`]
  if (st.swivel || st.tilt) tf.push(`perspective(${1200 * k}px) rotateY(${st.swivel}deg) rotateX(${st.tilt}deg)`)
  if (st.rot) tf.push(`rotate(${st.rot}deg)`)
  if (st.skewX) tf.push(`skewX(${st.skewX}deg)`)
  tf.push(`scale(${st.sx}, ${st.sy})`)
  const f = []
  const blur = st.blur + (st.dirBlur ? st.dirBlur.len * 0.25 : 0) // 방향 흐림은 일반 흐림으로 근사
  if (blur > 0.2) f.push(`blur(${blur * k}px)`)
  if (st.brightness != null && Math.abs(st.brightness - 1) > 0.005) f.push(`brightness(${st.brightness})`)
  if (st.glow > 0.3) f.push(`drop-shadow(0 0 ${st.glow * k}px rgba(255,255,255,.95))`) // 흰 글로우
  for (const s of st.shadows || []) {
    const r = (s.dir * Math.PI) / 180
    f.push(`drop-shadow(${Math.sin(r) * s.dist * k}px ${-Math.cos(r) * s.dist * k}px ${s.soft * 0.5 * k}px ${hexA(s.color, s.opacity)})`)
  }
  if (filterId && st.displace) f.unshift(`url(#${filterId})`)
  const style = { transform: tf.join(' '), opacity: Math.max(0, Math.min(1, st.opacity)) }
  if (f.length) style.filter = f.join(' ')
  const [l, t, r, b] = st.crop
  if (l || t || r || b) style.clipPath = `inset(${t}% ${r}% ${b}% ${l}%)`
  if (st.radius != null) style.borderRadius = `${st.radius}%`
  return style
}

/** 뒤틀기(Turbulent Displace) → SVG <feTurbulence>/<feDisplacementMap> 속성값 */
export function displaceAttrs(st, W = 1080, H = 1920) {
  if (!st.displace) return null
  const d = st.displace, k = Math.min(W, H) / 1080
  return {
    baseFrequency: 0.7 / Math.max(5, d.size * k),
    numOctaves: Math.max(1, Math.round(d.complexity)),
    seed: Math.floor(d.evolution / 15),
    scale: d.amount * k * 0.6,
  }
}

/** 물결(Wave Warp) → 글자별 세로 오프셋(px). xCenter = 글자 중심의 프레임 x(px) */
export function waveOffset(st, xCenter, W = 1080, H = 1920) {
  if (!st.wave) return 0
  const wv = st.wave, k = Math.min(W, H) / 1080
  const s = (xCenter / Math.max(2, wv.w * k)) * Math.PI * 2 - (wv.phase * Math.PI) / 180
  const w = wv.type === 1 ? Math.sign(Math.sin(s)) : wv.type === 2 ? (2 / Math.PI) * Math.asin(Math.sin(s)) : Math.sin(s)
  return w * wv.h * k
}

// ───────── 텍스트 스타일 ─────────
/** 색 팔레트 적용: map의 각 칸(fill·stroke·bg·accent·lineFills)에 팔레트 역할 이름(base·point·accent·ink)을 주면 그 색으로 바꾼 스타일 복사본.
 *  예) paletteStyle(S('흰-무테-받아쓰기'), P('vlog-mint'), { fill: 'base' }). 테두리가 없는 스타일에 stroke를 주면 strokeWidth(기본 2) 굵기로 추가 */
export function paletteStyle(ts, pal, map = {}) {
  const c = (r) => pal.colors[r] ?? r
  const o = { ...ts }
  if (map.fill) o.fill = c(map.fill)
  if (map.stroke) o.strokes = ts.strokes?.length ? ts.strokes.map((s, i) => (i === 0 ? { ...s, color: c(map.stroke) } : s)) : [{ color: c(map.stroke), width: map.strokeWidth ?? 2 }]
  if (map.bg && ts.bg) o.bg = { ...ts.bg, color: c(map.bg) }
  if (map.accent) o.accent = c(map.accent)
  if (map.lineFills) o.lineFills = map.lineFills.map(c)
  return o
}

/** 가는 괄호(ts.thinBrackets = {css, scaleY}): 괄호만 얇은 글꼴로 글자보다 길게 */
export const bracketStyle = (ts) => `display:inline-block;font-family:${ts.thinBrackets.css};transform:scaleY(${ts.thinBrackets.scaleY});margin:0 .06em`

/** 글자 → HTML. 줄마다 색·크기·글꼴(ts.lineFills, ts.lineSizes 배수, ts.lineFonts CSS), *단어* = 강조색(ts.accent, 크기 배수 ts.accentScale) */
export function textStyleHTML(ts, text) {
  const esc = (x) => x.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
  const br = (x) => ts.thinBrackets ? x.replace(/[\[\]]/g, (c) => `<span style="${bracketStyle(ts)}">${c}</span>`) : x
  const accent = (x) => br(esc(x)).replace(/\*([^*]+)\*/g, (_, w) => `<span style="color:${ts.accent || '#f6f06a'}${ts.accentScale ? `;font-size:${ts.accentScale}em` : ''}">${w}</span>`)
  return text.split('\n').map((l, i) => {
    const bx = ts.lineBoxes?.[i]
    const st = [ts.lineFills?.[i] && `color:${ts.lineFills[i]}`, ts.lineSizes?.[i] && `font-size:${ts.lineSizes[i]}em`, ts.lineFonts?.[i] && `font-family:${ts.lineFonts[i]}`,
      bx && `display:inline-block;background:${bx.color};color:${bx.text || 'inherit'};padding:${bx.padY ?? 0.06}em ${bx.padX ?? 0.3}em;border-radius:${bx.radius ?? 0}em;margin:${bx.gap ?? 0.1}em 0;line-height:1.15;text-shadow:${bx.shadow || 'none'}`].filter(Boolean).join(';')
    return st ? `<span style="${st}">${accent(l)}</span>` : accent(l)
  }).join('<br>')
}

/** 바깥 테두리 → 둥근 모서리 text-shadow 목록 (원을 여러 겹 둘러 둥근 테두리처럼).
 *  -webkit-text-stroke는 두꺼우면 모서리가 뾰족하게 튀어서 쓰지 않음 */
export function strokeShadows(strokes, scale = 1) {
  const out = []
  for (const st of [...strokes].sort((a, b) => a.width - b.width)) {
    const r = st.width * scale
    if (r <= 0) continue
    const rings = r <= 3 ? [r] : [r, r * 0.67, r * 0.34]
    for (const ring of rings) {
      const n = Math.min(48, Math.max(12, Math.ceil((2 * Math.PI * ring) / 1.5)))
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        out.push(`${(Math.cos(a) * ring).toFixed(2)}px ${(Math.sin(a) * ring).toFixed(2)}px 0 ${st.color}`)
      }
    }
  }
  return out.join(', ')
}

/** 박스 모양 SVG (viewBox 0 0 200 100, 늘어나도 선 두께 유지) */
export function bgShapeSVG(bg) {
  const f = bg.color, st = bg.border?.color || '#111111', w = bg.border?.width || 2
  const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" preserveAspectRatio="none">`
  const attr = `fill="${f}" stroke="${st}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linejoin="round"`
  if (bg.shape === 'cloud')
    return head + `<path ${attr} d="M30 78 C8 78 4 56 20 50 C10 34 30 18 46 26 C52 8 82 6 92 20 C104 4 136 6 142 22 C160 12 186 24 180 44 C198 52 194 78 172 80 C164 96 136 96 126 86 C112 98 84 98 72 86 C56 96 32 94 30 78 Z"/></svg>`
  if (bg.shape === 'speech')
    return head + `<path ${attr} d="M100 6 C152 6 194 20 194 40 C194 60 152 72 100 72 C88 72 76 71 66 69 L30 94 L44 64 C20 58 6 50 6 40 C6 20 48 6 100 6 Z"/></svg>`
  // paper: 살짝 울퉁불퉁한 찢은 종이 테두리
  return head + `<path ${attr} d="M3 6 L40 3 L80 5 L120 2 L160 5 L197 3 L196 30 L198 60 L196 97 L150 95 L110 98 L70 95 L30 97 L4 95 L2 60 L5 30 Z"/></svg>`
}

/** 텍스트 스타일 → CSS (테두리는 바깥쪽·둥근 모서리, 그림자는 테두리 포함). scale = W/1080
 *  scaleX(장평)가 있으면 transform을 쓰므로, 모션 transform은 이 요소를 감싼 바깥 요소에 건다 */
export function textStyleCSS(ts, scale = 1, fonts) {
  const font = fonts?.[ts.fontOriginal] || fonts?.[ts.font]
  const css = {
    fontFamily: font ? font.css : ts.font,
    fontWeight: font?.weight ?? 'normal',
    fontSize: `${ts.size * scale}px`,
    color: ts.fill,
    letterSpacing: `${(ts.tracking / 1000) * ts.size * scale}px`,
    lineHeight: 1.25,
    whiteSpace: 'pre-wrap',
    textAlign: 'center',
  }
  // 그림자 '크기'(size) = 그림자를 테두리 바깥으로 넓히는 값 → 그림자색 링을 테두리 바깥에 한 겹 더
  const rings = ts.strokes.filter((s) => s.width > 0)
  const sh0 = ts.shadow && ts.shadow.opacity > 0 && ts.shadow.size > 0.5 ? ts.shadow : null
  if (sh0) {
    const outer = Math.max(0, ...rings.map((s) => s.width)) + sh0.size
    rings.push({ color: hexA(sh0.color, sh0.opacity), width: outer })
  }
  if (rings.length) css.textShadow = strokeShadows(rings, scale)
  if (ts.glows?.length) css.textShadow = [css.textShadow, ...ts.glows.map(([x, y, b, c, a]) => `${x * scale}px ${y * scale}px ${b * scale}px ${hexA(c, a ?? 1)}`)].filter(Boolean).join(', ') // 테두리 바깥 네온·잔상 [가로, 세로, 흐림, 색, 투명도]
  const tf = []
  if (ts.rotate) tf.push(`rotate(${ts.rotate}deg)`) // 스티커·종이 박스 기울기
  if (ts.scaleX && ts.scaleX !== 100) tf.push(`scaleX(${ts.scaleX / 100})`)
  if (tf.length) { css.display = 'inline-block'; css.transform = tf.join(' ') }
  if (ts.underline) { css.textDecorationLine = 'underline'; css.textDecorationStyle = ts.underline.style || 'solid'; css.textDecorationColor = ts.underline.color; css.textDecorationThickness = `${(ts.underline.width || 3) * scale}px`; css.textUnderlineOffset = `${(ts.underline.offset ?? 8) * scale}px`; css.textDecorationSkipInk = 'none' } // 밑줄 (물결 wavy 등)
  if (ts.italic) css.fontStyle = 'italic' // 기울임 (폰트에 이탤릭이 없으면 브라우저가 기울여 그림)
  if (ts.bg) {
    css.lineHeight = 1.1 // 박스가 글자 위아래에 붙게 (박스는 줄 간격을 넣지 않음)
    css.background = hexA(ts.bg.color, ts.bg.opacity)
    css.padding = `${ts.bg.padding * scale * 0.55}px ${ts.bg.padding * scale}px`
    css.borderRadius = `${ts.bg.radius * scale}px`
    if (ts.bg.border && !ts.bg.shape) css.border = `${ts.bg.border.width * scale}px solid ${ts.bg.border.color}`
    if (ts.bg.shape) { // 말풍선·구름·찢은 종이: SVG 배경으로 그림 (글자 상자에 맞춰 늘어남)
      css.background = `url("data:image/svg+xml,${encodeURIComponent(bgShapeSVG(ts.bg))}") center / 100% 100% no-repeat`
      const p = ts.bg.padding * scale
      if (ts.bg.padX != null) css.padding = `${ts.bg.padY * scale}px ${ts.bg.padX * scale}px` // 새 키트: 박스 크기를 글자 크기와 따로 정함
      else css.padding = ts.bg.shape === 'cloud' ? `${p * 2}px ${p * 3}px ${p * 2.4}px` : ts.bg.shape === 'speech' ? `${p * 1.5}px ${p * 2.8}px ${p * 3.2}px` : `${p * 0.7}px ${p * 1.3}px`
    }
    css.boxDecorationBreak = 'clone'
    css.WebkitBoxDecorationBreak = 'clone'
  }
  if (ts.shadow && ts.shadow.opacity > 0) {
    const s = ts.shadow, r = (s.angle * Math.PI) / 180
    css.filter = `drop-shadow(${Math.sin(r) * s.distance * scale}px ${-Math.cos(r) * s.distance * scale}px ${Math.max(s.blur * 0.5, s.size) * scale}px ${hexA(s.color, s.opacity)})`
  }
  return css
}

// ───────── 장면 전환 ─────────
const ease = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)

/** 전환 진행도 p(0~1) → { a: 나가는 장면 스타일, b: 들어오는 장면 스타일, overlay?: 색 덮개 } */
export function transitionStyles(tr, p, W = 1080, H = 1920) {
  const e = ease(p), k = Math.min(W, H) / 1080
  const s = tr.spec
  const T = (x, y, extra = '') => `translate(${x}px, ${y}px) ${extra}`
  switch (s.type) {
    case 'dissolve': return { a: { opacity: 1 }, b: { opacity: p } }
    case 'dip': return { a: { opacity: p < 0.5 ? 1 : 0 }, b: { opacity: p < 0.5 ? 0 : 1 }, overlay: { background: s.color, opacity: 1 - Math.abs(p - 0.5) * 2 } }
    case 'flash': return { a: { opacity: p < 0.5 ? 1 : 0 }, b: { opacity: p < 0.5 ? 0 : 1 }, overlay: { background: '#fff', opacity: Math.max(0, 1 - Math.abs(p - 0.5) * 4) } }
    case 'push': {
      const bl = s.whip ? Math.sin(p * Math.PI) * 40 * k : 0
      const f = bl > 0.3 ? { filter: `blur(${bl}px)` } : {}
      return { a: { transform: T(-s.dx * W * e, -s.dy * H * e), ...f }, b: { transform: T(s.dx * W * (1 - e), s.dy * H * (1 - e)), ...f } }
    }
    case 'slide': return { a: {}, b: { transform: T(s.dx * W * (1 - e), s.dy * H * (1 - e)) } }
    case 'wipe': {
      const q = (1 - p) * 100
      const inset = { l: `0 ${q}% 0 0`, r: `0 0 0 ${q}%`, u: `${q}% 0 0 0`, d: `0 0 ${q}% 0` }[s.dir]
      return { a: {}, b: { clipPath: `inset(${inset})` } }
    }
    case 'iris': return { a: {}, b: { clipPath: `circle(${(Math.hypot(W, H) / 2) * e}px at 50% 50%)` } }
    case 'crossZoom': {
      if (p < 0.5) { const q = ease(p * 2); return { a: { transform: `scale(${1 + q * 1.5})`, filter: `blur(${q * 30 * k}px)` }, b: { opacity: 0 } } }
      const q = ease((p - 0.5) * 2)
      return { a: { opacity: 0 }, b: { transform: `scale(${2.5 - q * 1.5})`, filter: `blur(${(1 - q) * 30 * k}px)` } }
    }
    case 'zoomIn': return { a: {}, b: { transform: `scale(${0.6 + 0.4 * e})`, opacity: Math.min(1, p * 2) } }
    case 'zoomOutBlur': { // 컷 즉시 뒤 장면, 크게·흐리게 시작해서 감속하며 제자리
      const q = ease(p) // 흐림이 끝까지 남다가 늦게 맺힘
      return { a: { opacity: 0 }, b: { transform: `scale(${s.from - (s.from - 1) * q})`, transformOrigin: s.origin, filter: `blur(${(1 - q) * s.blur * k}px)` } }
    }
    case 'foldSqueeze': { // 앞 장면 가로로 접힘(가속) → 뒤 장면 펼쳐짐(감속)
      if (p < 0.5) return { a: { transform: `scaleX(${1 - (p * 2) ** 2})` }, b: { opacity: 0 } }
      return { a: { opacity: 0 }, b: { transform: `scaleX(${Math.max(0.001, 1 - (1 - (p - 0.5) * 2) ** 2)})` } }
    }
    default: return { a: {}, b: { opacity: p } }
  }
}

/** 원형 조명 덮개: motion.spot = {cx, cy(%), r, soft(px, 1080 기준), dim, fade(초)} → t초의 덮개 div CSS (자막보다 아래, 화면보다 위) */
export function spotlightStyle(t, spot, W = 1080) {
  const k = W / 1080, a = Math.min(1, Math.max(0, t / spot.fade))
  return {
    background: `radial-gradient(circle at ${spot.cx}% ${spot.cy}%, rgba(0,0,0,0) ${(spot.r - spot.soft) * k}px, rgba(0,0,0,${spot.dim}) ${spot.r * k}px)`,
    opacity: a,
  }
}

/** 하이라이트 박스 쓸기: 박스가 왼→오로 p(0~1)만큼 깔리고, 박스 위 글자만 hl.ink 색 (나머지는 원래 글자색) → HTML 문자열 */
export function highlightSweepHTML(word, p, hl) {
  const q = (p * 100).toFixed(1)
  return `<span style="background:linear-gradient(${hl.color},${hl.color}) no-repeat;background-size:${q}% 100%;padding:0 2px"><span style="background:linear-gradient(90deg,${hl.ink} ${q}%,currentColor ${q}%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent">${word}</span></span>`
}

/** 화면 딤 + 가운데 문구 줄별 등장(KIT.elements type dimlines): t초의 {dim, lines: [{visible, hl}]}. hl = 하이라이트 박스 진행 0~1 */
export function dimLinesState(el, t) {
  return {
    dim: t >= 0 ? el.dim : 0,
    lines: el.lines.map((l) => ({ visible: t >= l.at, hl: l.highlight ? Math.min(1, Math.max(0, (t - l.highlight.at) / l.highlight.dur)) : null })),
  }
}

// ───────── 글자 단위 애니메이션 ─────────
const easeOut = (u) => 1 - (1 - u) ** 3
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2
function bounceOut(u) {
  const n = 7.5625, d = 2.75
  if (u < 1 / d) return n * u * u
  if (u < 2 / d) return n * (u -= 1.5 / d) * u + 0.75
  if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + 0.9375
  return n * (u -= 2.625 / d) * u + 0.984375
}
const rand = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) }

const CHAR_FNS = {
  fadeUp: (u) => ({ opacity: easeOut(u), dy: 0.5 * (1 - easeOut(u)) }),
  bounce: (u) => ({ dy: -1.2 * (1 - bounceOut(u)), opacity: Math.min(1, u * 4) }),
  stairstep: (u) => ({ dy: u < 1 ? 0.8 * (1 - Math.round(u * 4) / 4) : 0, opacity: u > 0 ? 1 : 0 }),
  jump: (u) => ({ dy: -0.45 * Math.sin(Math.min(1, u) * Math.PI) }),
  blur: (u) => ({ blur: 0.4 * (1 - easeOut(u)), opacity: easeOut(u), sx: 1 + 0.4 * (1 - easeOut(u)), sy: 1 + 0.4 * (1 - easeOut(u)) }),
  fillWipe: (u) => ({ fillMix: u > 0.5 ? 1 : 0 }),
  pop: (u) => ({ sx: backOut(Math.min(1, u)), sy: backOut(Math.min(1, u)), opacity: u > 0 ? 1 : 0 }),
  typewriter: (u) => ({ opacity: u > 0 ? 1 : 0 }),
  rotateIn: (u) => ({ rot: -90 * (1 - easeOut(u)), opacity: easeOut(u), dy: 0.3 * (1 - easeOut(u)) }),
  dropIn: (u) => ({ dy: -1.5 * (1 - easeOut(u)), opacity: Math.min(1, u * 3) }),
  quiver: (_u, t, i) => ({ dx: (rand(i, Math.floor(t * 14)) - 0.5) * 0.08, dy: (rand(i + 50, Math.floor(t * 14)) - 0.5) * 0.08, rot: (rand(i + 9, Math.floor(t * 14)) - 0.5) * 6 }),
  wave: (_u, t, i) => ({ dy: -0.15 * Math.sin(t * 6 - i * 0.6) }),
  karaoke: (u) => ({ fillMix: u > 0 ? 1 : 0 }),
  quickType: (u) => ({ opacity: u > 0 ? 1 : 0 }),
  blink: (u) => (u <= 0 ? { opacity: 0 } : u < 0.34 ? { color: '#111111' } : u < 0.67 ? { color: '#8a8a8a' } : {}), // 검정→회색→원래 색
}

function charOrder(i, n, order) {
  if (order === 'backward') return n - 1 - i
  if (order === 'center') return Math.abs(i - (n - 1) / 2)
  if (order === 'random') return [...Array(n).keys()].sort((a, b) => rand(a, 7) - rand(b, 7)).indexOf(i)
  return i
}

/** 글자 i(전체 n자)의 t초 스타일. ca = KIT.charAnims 항목, opts로 charDur·stagger·order·color2 덮어쓰기 */
export function charStyle(ca, i, n, t, opts = {}) {
  const o = { ...ca.defaults, ...opts }
  const fn = CHAR_FNS[ca.id]
  const start = charOrder(i, n, o.order) * o.stagger
  const u = t < start ? 0 : Math.min(1, (t - start) / Math.max(0.01, o.charDur))
  const s = { dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, opacity: 1, blur: 0, fillMix: 0, ...fn(ca.loop ? 1 : u, t, i) }
  const style = {
    display: 'inline-block',
    transform: `translate(${s.dx}em, ${s.dy}em) rotate(${s.rot}deg) scale(${s.sx}, ${s.sy})`,
    opacity: s.opacity,
  }
  if (s.blur > 0.005) style.filter = `blur(${s.blur}em)`
  if (s.color) style.color = s.color
  else if (s.fillMix > 0 && o.color2) style.color = o.color2
  else if (o.color0) style.color = o.color0
  return style
}

// ───────── DOM 도우미 (HyperFrames·일반 HTML) ─────────
const kebab = (k) => (k.startsWith('Webkit') ? '-webkit-' + k.slice(6) : k).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
/** React 스타일 객체 → DOM 요소에 적용 (빈 키는 지움) */
export function applyStyle(el, style, keys = ['transform', 'opacity', 'filter', 'clipPath']) {
  for (const k of keys) el.style.removeProperty(kebab(k))
  for (const [k, v] of Object.entries(style)) el.style.setProperty(kebab(k), String(v))
}

/** KIT.fonts → @font-face CSS (설치돼 있으면 local 먼저, 없으면 CDN). 구글 폰트는 <link>로 따로 */
export function fontFaceCSS(fonts) {
  return Object.values(fonts).filter((f) => f.url || (f.local && !f.google)).map((f) => {
    if (!f.url) return `@font-face{font-family:'${f.family}';src:local('${f.local}');font-display:block}` // 원본(설치돼 있을 때만)
    const fmt = f.url.endsWith('.woff2') ? 'woff2' : 'woff'
    return `@font-face{font-family:'${f.family}';src:local('${f.local}'),url('${f.url}') format('${fmt}');font-display:block}`
  }).join('\n')
}


// ───────── 시각 요소 ─────────
const ease3 = (u) => 1 - (1 - clamp01(u)) ** 3

/** 하나씩 쌓기: i번째 항목이 t초에 보이는지 (자체 모션 없이 툭) */
export const staggerVisible = (i, t, interval = 0.33) => t >= i * interval

/** 손그림 선 (KIT.elements type 'stroke') → t초의 SVG 문자열.
 *  기본: 획마다 순서대로 그려짐. el.disc = 먼저 깔리는 원(체크 표시), el.delay = 선 시작 지연(초),
 *  el.loop = {step, period}: 0.3초마다 한 겹씩 겹쳐 그려지고 period마다 비었다 다시 (낙서 동그라미). el.marks = 겹마다 바뀌는 작은 표시(떨림) */
export function strokeSVG(el, t, size = 400) {
  const gid = el.gradient ? 'g' + Math.abs([...el.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 99991) : null
  const line = (d, off, c = gid ? `url(#${gid})` : el.color, w = el.width) => `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${off}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
  let body = gid ? `<defs><linearGradient id="${gid}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${el.gradient[0]}"/><stop offset="1" stop-color="${el.gradient[1]}"/></linearGradient></defs>` : ''
  if (el.disc) body += `<circle cx="${el.disc.cx}" cy="${el.disc.cy}" r="${el.disc.r}" fill="${el.disc.color}"/>`
  if (el.loop) {
    const { step, period } = el.loop
    const k = Math.floor((((t % period) + period) % period) / step) // 지금 몇 번째 겹
    if (k < el.paths.length) {
      body += el.paths.slice(0, k + 1).map((d) => line(d, 0)).join('')
      if (el.marks) body += el.marks[k % el.marks.length].map((d) => line(d, 0, el.color, el.width * 0.8)).join('')
    }
  } else {
    const tt = t - (el.delay || 0), n = el.paths.length
    const durs = el.durations || el.paths.map(() => el.duration / n) // 획마다 길이 (화살표 몸통 길게, 화살촉 짧게)
    let start = 0
    body += el.paths.map((d, i) => { const u = (tt - start) / durs[i]; start += durs[i]; return line(d, 1 - (el.linear ? clamp01(u) : ease3(u))) }).join('')
  }
  return `<svg viewBox="${el.viewBox}" width="${size}" style="overflow:visible">${body}</svg>`
}

/** 쓰기 반짝이 가루: 글씨가 드러나는 끝(dur초 동안 왼→오)을 따라 생기고 linger초 남는 입자. t = 쓰기 시작 기준 초, 좌표는 글자 상자 기준 % */
export function sparkleTrail(t, opts = {}) {
  const { count = 14, linger = 0.4, dur = 0.25 } = opts
  const out = []
  for (let i = 0; i < count; i++) {
    const born = (i / count) * dur
    const age = t - born
    if (age < 0 || age > linger) continue
    const r = rand(i, 3)
    out.push({ x: (i / count) * 100 + (r - 0.5) * 6, y: 15 + rand(i, 5) * 70 - age * 40, size: 0.25 + rand(i, 7) * 0.35, opacity: 1 - age / linger })
  }
  return out
}

/** 원형 카운트다운 → SVG 문자열. total초에서 줄어듦 */
export function countdownSVG(t, total = 60, size = 220) {
  const left = Math.max(0, total - t)
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(Math.floor(left % 60)).padStart(2, '0')
  const C = 2 * Math.PI * 44, frac = left / total
  return `<svg viewBox="0 0 100 100" width="${size}"><circle cx="50" cy="50" r="44" fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.3)" stroke-width="6"/><circle cx="50" cy="50" r="44" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - frac)}" transform="rotate(-90 50 50)"/><text x="50" y="58" text-anchor="middle" font-family="Pretendard, sans-serif" font-weight="800" font-size="22" fill="#fff">${mm}:${ss}</text></svg>`
}

/** 가로 띠 글리치: t초의 가로 띠 목록 [{top, height, dx, show}] (% 단위, dx는 요소 폭 기준 %).
 *  보이는 띠 비율 20→35→60→75→60→95→100% (2프레임마다), 마지막엔 RGB 분리(rgb=true) */
export function sliceGlitch(t, opts = {}) {
  const { bands = 10, dur = 0.4 } = opts
  if (t >= dur) return { bands: [{ top: 0, height: 100, dx: 0, show: true }], rgb: false }
  const steps = [0.2, 0.35, 0.6, 0.75, 0.6, 0.95, 1]
  const k = Math.min(steps.length - 1, Math.max(0, Math.floor((t / dur) * steps.length)))
  const frac = steps[k]
  const out = []
  for (let i = 0; i < bands; i++) {
    const r = rand(i, k + 3)
    out.push({ top: (i / bands) * 100, height: 100 / bands, dx: k >= 5 ? 0 : (rand(i, k + 11) - 0.5) * 28, show: r < frac })
  }
  return { bands: out, rgb: k >= 5 }
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 꾸밈 요소(type clip, el.fit) 배치: 얼굴 크기 기준으로 클립(1080² 캔버스)의 위치·크기(px)를 돌려줌
 *  face = {x, y, w, h} 얼굴 가운데·폭·높이 (영상 좌표), sub = {x, y, w, h} 감쌀 자막 상자 가운데·크기 (at이 sub·sub-under일 때)
 *  el.content = 캔버스 안에서 그림이 차지하는 영역(전 프레임 합), el.fit = {face: 그림 폭 ÷ 얼굴 폭 (sub 계열은 ÷ 자막 폭), at}
 *  at: head-right · head-left · head-top · head-top-right · head-top-left · head-over(머리 위에 겹침) · sub(자막을 감쌈) · sub-under(자막 밑줄)
 *  얼굴을 못 찾으면 face = {x: W/2, y: H*0.52, w: W*0.31, h: W*0.37} (세로 토킹 영상 평균). 말자막은 얼굴(턱) 아래에 둔다 */
export function faceFit(el, face, sub, W = 1080, H = 1920) {
  const f = el.fit || { face: 0.8, at: 'head-right' }, at = f.at
  const c = el.content || { x: 0, y: 0, w: el.w || 1080, h: el.h || 1080 }
  face = face || { x: W / 2, y: H * 0.52, w: W * 0.31, h: W * 0.37 }
  const isSub = (at === 'sub' || at === 'sub-under') && sub
  const s = (f.face * (isSub ? sub.w : face.w)) / c.w // 클립 배율
  const cw = c.w * s, ch = c.h * s, F = face.w, Fh = face.h
  let tx = face.x, ty = face.y // 그림 가운데가 갈 자리
  if (isSub) { tx = sub.x; ty = at === 'sub' ? sub.y : sub.y + sub.h * 0.5 + ch * 0.3 }
  else if (at === 'head-right' || at === 'head-left') { tx = face.x + (at === 'head-right' ? 1 : -1) * (0.55 * F + 0.5 * cw); ty = face.y - 0.25 * Fh }
  else if (at === 'head-top') { ty = face.y - 0.45 * Fh - 0.5 * ch }
  else if (at === 'head-top-right' || at === 'head-top-left') { tx = face.x + (at === 'head-top-right' ? 1 : -1) * (0.35 * F + 0.5 * cw); ty = face.y - 0.4 * Fh - 0.4 * ch }
  else if (at === 'head-over') { ty = face.y - 0.2 * Fh }
  if (cw < W) tx = Math.min(W - cw / 2, Math.max(cw / 2, tx)) // 그림이 화면 밖으로 나가지 않게
  if (ch < H) ty = Math.min(H - ch / 2, Math.max(ch / 2, ty))
  const cx0 = c.x + c.w / 2, cy0 = c.y + c.h / 2
  return { left: tx - cx0 * s, top: ty - cy0 * s, width: (el.w || 1080) * s, height: (el.h || 1080) * s, scale: s }
}

/** 꾸밈 소스(WebM·이미지) 색을 색 조합(KIT.colorCombos)에 맞추는 SVG 필터 → '<filter id=...>…</filter>' 문자열
 *  mode: 'mono' = 메인 색 한 가지(흰/검정 단색 선) · 'shade' = 진한 색→메인→밝은 색(입체 음영 유지) · 'duo' = 진한 색 테두리 + 보조색 칠 · 'none' = 그대로
 *  쓰는 법: <svg width=0 height=0>{recolorFilterSVG('kk', combo, el.recolor)}</svg> 넣고 요소에 style="filter:url(#kk)" */
export function recolorFilterSVG(id, combo, mode = 'mono') {
  if (mode === 'none') return ''
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  const ramp = mode === 'shade' ? [combo.ink, combo.main, combo.light] : mode === 'duo' ? [combo.ink, combo.sub] : [combo.main, combo.main]
  const rr = ramp.map(rgb), tv = (k) => rr.map((c) => c[k].toFixed(3)).join(' ')
  return `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="${tv(0)}"/><feFuncG type="table" tableValues="${tv(1)}"/><feFuncB type="table" tableValues="${tv(2)}"/></feComponentTransfer></filter>`
}

/** 자막 위 그래픽용 스톱워치: u초 지났을 때 total초 → 0초로 줄어드는 링(메인 색) + 남은 초. speed초 동안 다 줄어듦 */
export function stopwatchSVG(u, total, size = 200, main = '#ff4fa3', speed = 0.6, font = 'Pretendard') {
  const left = Math.max(0, total - (u * total) / speed), C = 2 * Math.PI * 40, f = left / total
  return `<svg viewBox="0 0 100 100" width="${size}" style="overflow:visible"><rect x="44" y="0" width="12" height="9" fill="#111"/><circle cx="50" cy="56" r="40" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="50" cy="56" r="40" fill="none" stroke="${main}" stroke-width="9" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 50 56)"/><circle cx="50" cy="56" r="44.5" fill="none" stroke="#111" stroke-width="2"/><text x="50" y="66" text-anchor="middle" font-family="${font}" font-size="28" fill="#111">${Math.ceil(left)}초</text></svg>`
}
