// 밸런스 숫자는 전부 여기서 고칩니다.
const CFG = {
  cols: 7, rows: 9, slots: 4,
  // 재료 줄. 보드의 숫자는 줄 번호 × 10 + 단계 (예: 3 = 단추, 13 = 마카롱). from: 이 판부터 나옴
  chains: [
    { name: '빨래', items: ['솜', '실타래', '단추', '양말', '쿠션', '담요', '포근한 침대'] },
    { name: '간식', items: ['우유', '푸딩', '마카롱', '팬케이크', '케이크', '파르페', '3단 케이크'], from: 2 },
    { name: '정원', items: ['씨앗', '새싹', '꽃봉오리', '튤립', '꽃다발', '귤나무', '꽃수레'], from: 3 },
    { name: '찻상', items: ['찻잎', '티백', '각설탕', '찻잔', '찻주전자', '티 세트', '3단 트레이'], from: 4 },
    { name: '공방', items: ['나사', '톱니바퀴', '망치', '공구함', '자명종', '오르골', '로봇'], from: 5 },
    { name: '보석', items: ['조약돌', '유리구슬', '수정', '반지', '목걸이', '브로치', '왕관'], from: 6 },
    { name: '단서', items: ['종잇조각', '편지', '열쇠', '돋보기', '수첩', '탐정 모자', '비밀 상자'], from: 7 },
    { name: '밤하늘', items: ['별가루', '별', '초승달', '별 담은 병', '등불', '망원경', '밤하늘 구슬'], from: 8 },
  ],
  top: 7,
  // 특별한 블록. 8 기운 간식, 9 금단추(둘 다 3단계까지 합쳐짐), 10 요술 단추, 11 가위
  extras: {
    8: { name: '기운', items: ['기운 사탕', '기운 주스', '기운 간식통'], use: [8, 20, 48], what: 'energy' },
    9: { name: '금단추', items: ['금단추 하나', '금단추 더미', '금단추 주머니'], use: [6, 15, 38], what: 'coins' },
    10: { name: '요술', items: ['요술 단추'], tell: '아무 재료에나 끌어다 놓으면 한 단계 올라요' },
    11: { name: '가위', items: ['가위'], tell: '재료에 끌어다 놓으면 아래 단계 둘로 나눠요' },
  },
  extraTop: 3,
  // 바구니: 보드 위에 놓이고, 누르면 재료가 나옴. 보드의 숫자는 200 + 순서 × 10 + 레벨
  gens: [
    { name: '빨래 바구니', chains: [0], from: 1 },
    { name: '간식 찬장', chains: [1, 3], from: 2 },
    { name: '꽃 화분', chains: [2], from: 3 },
    { name: '고물 상자', chains: [4, 5], from: 5 },
    { name: '탐정 가방', chains: [6, 7], from: 7 },
  ],
  // 바구니 레벨별: cost 이 레벨로 키우는 금단추 / odds 1, 2, 3단계가 나올 확률
  genLevels: [null,
    { cost: 0, odds: [.88, .12, 0] },
    { cost: 80, odds: [.74, .24, .02] },
    { cost: 200, odds: [.6, .33, .07] },
    { cost: 480, odds: [.46, .4, .14] },
    { cost: 1100, odds: [.32, .44, .24] },
  ],
  // 기운: 재료를 하나 꺼낼 때마다 1. every초마다 1씩 참. stage: 판을 깨면 받는 양
  energy: { max: 100, every: 12, stage: 40, free: 60, buy: 60, prices: [40, 80, 160] },
  // 한 번에 기운을 n만큼 쓰고 그만큼 높은 단계를 꺼냄
  boost: [{ n: 1, up: 0 }, { n: 2, up: 1, from: 6 }, { n: 4, up: 2, from: 12 }],
  bag: { start: 6, max: 15, price: n => 60 + (n - 6) * 40 },   // 보관함 칸 수와 다음 칸 값
  sell: [0, 0, 1, 2, 4, 8, 16, 32],                           // 단계별 파는 값
  mergeGift: .06,                                             // 4단계 이상을 만들 때 특별한 블록이 튀어나올 확률
  // 손님 선물: [블록, 가중치]
  giftOdds: .34, gifts: [[81, 45], [91, 30], [101, 14], [111, 11]],
  guestTypes: 5,
  open: [2, 6, 1, 5],                                         // 처음부터 열린 자리: 위, 아래 줄, 왼쪽, 오른쪽 칸
  asleep: .38,                                                // 처음에 닫힌 자리가 먼지 대신 이불 덮인 재료일 확률
  dustHide: .75,                                              // 먼지가 이불 덮인 재료를 깔고 잘 확률
  dustNew: s => s < 4 ? 0 : 3, dustRoom: 22,                  // 새 판마다 굴러오는 먼지 수, 빈칸이 이만큼 넘을 때만
  bossEvery: 5,
  guests: s => s < 3 ? 2 + s : s % 5 === 0 ? 5 : 6,           // 판별 손님 수
  levels: s => s < 2 ? [2, 3] : s < 4 ? [3, 3, 4] : s < 7 ? [3, 4, 4, 5] : s < 12 ? [4, 4, 5, 5, 6] : s < 20 ? [4, 5, 5, 6] : [4, 5, 5, 6, 6, 7], // 주문 재료 단계
  doubleOrder: s => s < 2 ? 0 : 0.35,                         // 재료 2개 주문 확률
  bossOrder: s => s < 10 ? [4, 4, 3] : s < 20 ? [5, 4, 4] : [6, 5, 5],
  tip: cost => Math.round(4 + cost * .55),                    // 주문에 드는 1단계 재료 수로 정하는 팁
  dustGrind: 10, dustCraft: 30, pity: 2,
  // 보상 상자 확률 [천, 반짝, 황금]. grade: 상자별로 나오는 조각의 재질
  box: { odds: [.6, .29, .11], names: ['', '천 상자', '반짝 상자', '황금 상자'], dust: 10, grade: [0, 1, 2, 3] },
  parts: { feet: '발', body: '몸통', hands: '손', tail: '꼬리', face: '얼굴' },

  // ---- 동상 재질 ----
  // mult: 금단추 배수 / worth: 겹쳤을 때 쌓이는 스택 / need, cost: 다음 재질로 올릴 때 드는 스택과 금단추
  materials: [null,
    { id: 'stone', name: '돌', mult: 1, worth: 1, need: 2, cost: 120 },
    { id: 'copper', name: '구리', mult: 1.5, worth: 2, need: 4, cost: 350 },
    { id: 'silver', name: '은', mult: 2.5, worth: 4, need: 8, cost: 1000 },
    { id: 'gold', name: '황금', mult: 5, worth: 9, need: 18, cost: 3500 },
    { id: 'prism', name: '프리즘', mult: 10, worth: 20 },
  ],
  support: .1,                  // 대표가 아닌 동상의 배수가 더해지는 비율
  bonusGrade: 3,                // 이 재질부터 완성 보너스가 더 커짐

  // ---- 판 정산: 기본 팁 × 동상 ----
  settle: { newGuest: 10, win: 20 },

  // ---- 뽑기 자판기 ----
  // cost: 이 레벨로 올리는 값 / odds: 돌, 구리, 은, 황금, 프리즘 확률(%) / fresh: 빈자리 조각이 나올 가중치 / batch: 한 번에 뽑는 수
  machine: {
    levels: [null,
      { cost: 0, odds: [80, 17, 2.8, .2, 0], fresh: 1.5, batch: [1] },
      { cost: 250, odds: [66, 26, 7, .9, .1], fresh: 2, batch: [1, 5] },
      { cost: 700, odds: [50, 33, 13.5, 3, .5], fresh: 2.5, batch: [1, 5, 10] },
      { cost: 2000, odds: [35, 35, 22, 6.5, 1.5], fresh: 3, batch: [1, 5, 10] },
      { cost: 5500, odds: [22, 32, 30, 12, 4], fresh: 4, batch: [1, 5, 10] },
    ],
    price: { 1: 60, 5: 285, 10: 540 },
    sure: { 10: 3 },            // 10회 뽑기는 은(3) 이상 하나를 보장
    refund: 8,                  // 프리즘까지 다 올린 조각이 겹치면 스택 1당 돌려주는 금단추 (평균이 뽑기 값보다 낮아야 함)
  },
  statues: {
    bopu: { name: '보푸', to: '보푸에게', line: '놀라면 납작해지는 보푸라기', bonus: n => `기운 최대치 +${10 + 5 * n}` },
    jjak: { name: '짝짝이', to: '짝짝이에게', line: '잃어버린 짝을 찾는 양말', bonus: n => `손님 팁 +${10 + 2 * n}%` },
    // from: 이 판부터 만날 수 있음
    kkul: { name: '쿨쿨이', to: '쿨쿨이에게', from: 7, line: '눕기만 하면 잠드는 베개', bonus: n => `기운이 ${10 + 3 * n}% 빨리 차요` },
    dal: { name: '달콩이', to: '달콩이에게', from: 11, line: '뭐든 반씩 나눠 먹는 마카롱', bonus: n => `한 단계 높은 재료가 나올 확률 +${5 + n}%` },
    hoho: { name: '호호', to: '호호에게', from: 16, line: '따뜻한 말만 하는 찻주전자', bonus: n => `손님마다 금단추 +${1 + n}` },
    byul: { name: '별담이', to: '별담이에게', from: 21, line: '소원을 모으는 별 쿠션', bonus: n => `황금 상자 확률 +${5 + n}%` },
  },
};
CFG.grades = CFG.materials.map(m => m ? m.name : '');
// 재료 숫자 다루기
CFG.lv = v => v % 10;
CFG.row = v => Math.floor(v / 10);
CFG.isGen = v => v >= 200;
CFG.gen = v => CFG.gens[CFG.row(v) - 20];
CFG.isItem = v => v > 0 && v < 80;                             // 손님이 주문하는 보통 재료
CFG.line = v => CFG.chains[CFG.row(v)] || CFG.extras[CFG.row(v)];
CFG.topOf = v => CFG.isItem(v) ? CFG.top : v < 100 ? CFG.extraTop : 0;   // 0이면 같은 것끼리 합쳐지지 않음
CFG.name = v => CFG.isGen(v) ? CFG.gen(v).name : CFG.line(v).items[v % 10 - 1];
CFG.openLines = s => CFG.gens.filter(g => s >= g.from).flatMap(g => g.chains).filter(c => s >= (CFG.chains[c].from || 0));
