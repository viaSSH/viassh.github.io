/* 전설까지 가는 다섯 직급. 실제 호칭이 있는 직업은 그대로, 없는 직업은 있을 법하게 지었다.
   승진 단계 칸이 좁으므로 하나에 다섯 글자까지. 같은 사다리를 쓰는 직업은 한 줄에 묶는다 */
"use strict";
const RANKS = `
chipdesign chipdevice chippi chiptd chipprocess chipequip chiptest chippkg chipqa chipcs chipfw chipinfra chipplan mecheng pm marketer hr account sales trade assistant md|사원 대리 과장 차장 부장
backend frontend mobile aieng embedded devops|신입 주니어 시니어 테크리드 CTO
data|신입 주니어 시니어 데이터리드 CDO
security|신입 담당자 선임 보안팀장 CISO
gamedev|신입 주니어 시니어 리드 디렉터
helpdesk|막내 담당자 선임 팀장 전산실장
qa|신입 주니어 시니어 QA리드 품질이사
callcenter|교육생 상담원 파트장 팀장 센터장
realtor|중개보조 소속중개사 개업중개사 동네박사 부동산왕
banker|행원 대리 과장 차장 지점장
insurance|신입 설계사 팀장 지점장 본부장
tax|수습 세무사 팀장 파트너 대표
designer designgraphic designproduct designmotion|인턴 주니어 시니어 디자인팀장 디렉터
designfashion|막내 디자이너 실장 수석 디렉터
webtoon|어시 데뷔작가 연재작가 인기작가 드라마화
writer|지망생 등단 증쇄 베스트셀러 교과서수록
youtuber|가족구독 천명 실버버튼 골드버튼 다이아버튼
video|조연출 입봉PD PD 메인PD CP
photo|보조 촬영기사 실장 스타작가 거장
musician|방구석 버스킹 1집가수 전석매진 돔투어
actor|엑스트라 단역 조연 주연 천만배우
reporter|수습기자 기자 차장 부장 편집국장
interior|막내 대리 실장 소장 대표
architect|실습생 건축사보 건축사 소장 거장
doctor|인턴 레지던트 전문의 과장 병원장
dentist|새내기 페이닥터 전문의 원장 대표원장
nurse nurseer nurseicu nurseor|신규 일반간호사 책임간호사 수간호사 간호부장
nurseclinic|신입 간호사 주임 팀장 실장
pharmacist|새내기 근무약사 관리약사 약국장 동네사랑방
physio|신입 치료사 주임 팀장 치료실장
vet|인턴 수의사 과장 부원장 원장
caregiver|실습생 요양보호사 베테랑 손주대행 효도9단
hygienist|신입 위생사 팀장 실장 총괄실장
counselor|수련생 2급상담사 1급상담사 수퍼바이저 센터장
teacher teacherelem teacherspecial teacherhealth|신규교사 정교사 부장교사 교감 교장
kinder|실습생 교사 주임교사 원감 원장
tutor|조교 강사 전임강사 대표강사 일타강사
professor|시간강사 조교수 부교수 정교수 총장
student|새내기 헌내기 복학생 졸업반 화석
trainer|수습 트레이너 팀장 매니저 관장님
civil civiloffice civiltax civiledu|9급 8급 7급 6급 5급
postman|초보 집배원 골목박사 팀장 우체국장
prison|교도 교사 교위 교감 교정관
police|순경 경장 경사 경위 경감
fire|소방사 소방교 소방장 소방위 소방경
soldier|이병 일병 상병 병장 말년병장
lawyer|수습 어쏘 시니어 파트너 대표
social|신입 선임 과장 국장 관장
librarian|준사서 2급정사서 1급정사서 사서과장 도서관장
hair beauty|스태프 디자이너 실장 부원장 원장
store|알바 고참알바 매니저 점장 점주
shopsales|막내 판매사원 부매니저 매니저 샵마스터
flight|승무원 부사무장 사무장 선임사무장 수석사무장
hotel|인턴 벨맨 프런트 지배인 총지배인
florist|수습 리본담당 플로리스트 실장 꽃집주인
cook|설거지 막내 파트장 수셰프 총괄셰프
barista|알바 바리스타 매니저 점장 로스터
baker|막내 반죽담당 오븐담당 셰프 제과기능장
server|알바 홀직원 홀매니저 점장 사장님
restaurant|초보사장 동네맛집 줄서는집 방송맛집 백년가게
cleaner|초보 광택요원 얼룩사냥꾼 반장 소장
guard|막내 대원 조장 반장 보안실장
delivery|초보 콜잡이 골목박사 신호도사 배달의신
courier|초보 기사님 에이스 조장 대리점장
bus|견습 마을버스 시내버스 광역버스 모범기사
truck|1톤 5톤 11톤 25톤 트레일러
pilot|훈련생 부기장 선임부기장 기장 수석기장
electrician|조공 기능사 산업기사 기사 기능장
builder|조공 준기공 기공 작업반장 현장소장
mechanic|막내 정비사 선임 정비반장 공장장
factory|사원 조장 반장 직장 공장장
civileng|기사 대리 과장 공사부장 현장소장
farmer|텃밭지기 새싹농부 트랙터주인 이장님 땅부자
fisher|멀미중 선원 갑판장 선장 선주
warehouse|알바 사원 조장 파트장 센터장
lab|인턴 연구원 선임 책임 연구소장
ceo|1인기업 시드투자 시리즈A 유니콘 상장사
homemaker|살림초보 냉털요리사 정리의신 살림9단 집안의회장
jobseeker|취준1일 서류통과 1차면접 최종면접 첫출근
trader|주린이 물린이 존버 익절 슈퍼개미
athlete|연습생 후보 주전 국가대표 금메달
clergy|수련생 새내기 길잡이 어른 큰어른
onlineseller|첫주문 단골백명 파워셀러 창고주인 브랜드
`.trim().split("\n").reduce((o, l) => { const [ids, r] = l.split("|"); ids.split(" ").forEach(i => { o[i] = r.split(" "); }); return o; }, {});
/* 직접 적은 직업: 어디에나 어울리는 호칭 */
const RANKS_ANY = ["새내기", "숙련자", "에이스", "베테랑", "달인"];
const ranksOf = j => (j.custom ? null : RANKS[j.id]) || RANKS_ANY;
if (typeof module !== "undefined") module.exports = { RANKS, RANKS_ANY, ranksOf };
