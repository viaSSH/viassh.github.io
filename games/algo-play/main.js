/* 원본은 비공개 저장소 viaSSH/algo-play. 여기서 고치지 말고 원본에서 고친 뒤 npm run build:web으로 다시 만드세요 */
/* 블로그에서 토스 기능을 대신한다. 토스용은 src/host.js */
import { startGame } from "./game.js?v=8bca22829b";

const KEY = "algo-play:v1", URL_ = document.querySelector("link[rel=canonical]").href, back = document.getElementById("back");
const toast = text => { document.querySelector(".toast")?.remove(); const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = text; document.body.append(e); setTimeout(() => e.remove(), 2800); };
let goHome = () => {}, state = () => ({ at: "home" }), pushed = false;
const atHome = () => state().at === "home";

/* 브라우저 뒤로가기: 문제 안에서는 블로그를 떠나지 않고 게임 첫 화면으로 간다 */
function sync() {
  document.body.classList.toggle("at-home", atHome());
  if (!atHome() && !pushed) { pushed = true; history.pushState({ algo: 1 }, ""); }
  else if (atHome() && pushed) { pushed = false; history.back(); }
}
addEventListener("popstate", () => { if (!pushed) return; pushed = false; if (!atHome()) goHome(); sync(); scrollTo(0, 0); });
document.addEventListener("click", sync);
back.onclick = () => goHome();

startGame({
  load: () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
  save: value => { try { localStorage.setItem(KEY, value); } catch (e) {} },
  haptic: kind => { try { navigator.vibrate?.(kind === "tap" ? 10 : 40); } catch (e) {} },
  track: (name, params) => { try { window.gtag?.("event", name, { host_app: "algo_blog", ...params }); } catch (e) {} },
  async share(text) {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ text, url: URL_ }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${URL_}`); toast("글과 주소를 복사했어요. 친구에게 붙여 넣어 보세요"); } catch (e) { toast("복사가 막혀 있어요. 주소창의 주소를 보내 주세요"); }
  },
  onBack: fn => { goHome = fn; },
  close() {},
  keep: fn => { state = fn; }, kept: null
});
sync();
