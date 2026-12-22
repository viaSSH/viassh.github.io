// 밸런스 숫자는 전부 여기서 고칩니다.
const CFG = {
  cols: 5, rows: 6, hearts: 3, slots: 3,
  // 재료 두 줄. 보드의 숫자는 줄 번호 × 10 + 단계 (예: 3 = 단추, 13 = 마카롱)
  chains: [
    { name: '빨래', items: ['솜', '실타래', '단추', '양말', '쿠션'] },
    { name: '간식', items: ['우유', '푸딩', '마카롱', '팬케이크', '케이크'], from: 6 },
  ],
  top: 5,
  snackOrder: 0.45,             // 간식이 열린 뒤 주문이 간식일 확률
  guestTypes: 5,
  luckyDraw: 0.15,              // 뽑을 때 2단계가 나올 확률
  startItems: 4,
  // 먼지 뭉치
  dustBunnies: s => s < 4 ? 0 : s < 6 ? 6 : s < 8 ? 7 : 8,   // 처음 자고 있는 수
  dustHide: 2, dustHideLevels: [2, 3],                      // 재료를 깔고 자는 수, 그 재료 단계
  dustRoll: s => s < 4 ? 0 : 20,                            // 몇 초마다 굴러오나 (0이면 안 옴)
  dustMax: 12,                                              // 보드에 있을 수 있는 최대 수
  bossEvery: 5,
  guests: s => s % 5 === 0 ? 6 : Math.min(8, 4 + s),   // 판별 손님 수
  levels: s => s < 3 ? [2, 3] : s < 5 ? [2, 3, 3, 4] : [2, 3, 3, 4, 4, 5], // 주문 재료 단계
  doubleOrder: s => s < 3 ? 0 : 0.3,                  // 재료 2개 주문 확률
  bossOrder: s => s < 6 ? [3, 4, 4] : [4, 13, 14],
  patience: (cost, s) => 52 + cost * 3 - Math.min(12, s),   // 초
  bossPatience: 130,
  arriveDelay: 1.2,
  dustLose: 10, dustGrind: 10, dustCraft: 30, pity: 2,
  // 보상 상자 확률 [천, 반짝, 황금]. 하트를 다 지키면 perfect를 씁니다. grade: 상자별로 나오는 조각의 재질
  box: { normal: [.68, .25, .07], perfect: [.5, .35, .15], names: ['', '천 상자', '반짝 상자', '황금 상자'], dust: 10, grade: [0, 1, 2, 3] },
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

  // ---- 판 정산: 기본 팁 × 연승·하트 × 동상 ----
  settle: {
    guest: 5, newGuest: 10, win: 20,          // 기본 팁
    streak: [1, 1, 1.1, 1.2, 1.3, 1.5],       // 연승 수별 배수 (마지막 값이 최대)
    perfect: 1.2,                             // 하트를 다 지켰을 때
  },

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
    bopu: { name: '보푸', to: '보푸에게', line: '놀라면 납작해지는 보푸라기', bonus: n => `시작 재료 +${2 + n}` },
    jjak: { name: '짝짝이', to: '짝짝이에게', line: '잃어버린 짝을 찾는 양말', bonus: n => `손님 인내심 +${10 + 2 * n}%` },
    // from: 이 판부터 만날 수 있음
    kkul: { name: '쿨쿨이', to: '쿨쿨이에게', from: 7, line: '눕기만 하면 잠드는 베개', bonus: n => `먼지가 ${8 + 2 * n}초 늦게 굴러와요` },
    dal: { name: '달콩이', to: '달콩이에게', from: 11, line: '뭐든 반씩 나눠 먹는 마카롱', bonus: n => `2단계가 바로 나올 확률 +${5 + n}%` },
    hoho: { name: '호호', to: '호호에게', from: 16, line: '따뜻한 말만 하는 찻주전자', bonus: n => `손님마다 금단추 +${1 + n}` },
    byul: { name: '별담이', to: '별담이에게', from: 21, line: '소원을 모으는 별 쿠션', bonus: n => `황금 상자 확률 +${5 + n}%` },
  },
};
CFG.grades = CFG.materials.map(m => m ? m.name : '');
// 재료 숫자 다루기
CFG.lv = v => v % 10;
CFG.name = v => CFG.chains[Math.floor(v / 10)].items[v % 10 - 1];
CFG.open = s => CFG.chains.map((_, i) => i).filter(i => s >= (CFG.chains[i].from || 0));
