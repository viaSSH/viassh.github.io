/* 이 게임을 가져다 쓰는 저장소(블로그, 토스, 피클)에 복사해 두는 도구. 원본은 viaSSH/job-guess의 tools/pull.mjs
   설정과 파일 지문은 이 파일과 같은 폴더의 sync.json에 있다. 쓰는 법은 원본 저장소의 docs/PORTING.md
     node pull.mjs [원본 폴더]   원본의 game/을 가져온다. 폴더를 안 적으면 이 저장소 옆의 ../job-guess
     node pull.mjs --check       가져온 파일을 여기서 고치지 않았는지 확인한다 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), CONFIG = resolve(HERE, "sync.json"), config = JSON.parse(await readFile(CONFIG, "utf8"));
const ROOT = resolve(HERE, config.root), TO = resolve(ROOT, config.to), had = config.files || {};
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const fail = text => { console.error(text); process.exit(1); };

if (process.argv.includes("--check")) {
  const wrong = [];
  for (const [name, sum] of Object.entries(had)) if (hash(await readFile(resolve(TO, name)).catch(() => "")) !== sum) wrong.push(name);
  if (wrong.length) fail(`${config.to}의 파일이 원본과 달라요: ${wrong.join(", ")}\n게임은 ${config.repo}에서 고친 뒤 가져오세요.`);
  console.log(`게임 파일 ${Object.keys(had).length}개가 ${config.repo} ${config.commit.slice(0, 7)}와 같아요.`);
} else {
  const from = resolve(process.argv[2] || resolve(ROOT, "../job-guess")), git = (...a) => execFileSync("git", ["-C", from, ...a], { encoding: "utf8" }).trim();
  if (git("status", "--porcelain", "--", "game")) fail("원본에 아직 저장(commit)하지 않은 변경이 있어요. 먼저 commit하세요.");
  const list = JSON.parse(await readFile(resolve(from, "game/files.json"), "utf8")), names = [...new Set([list.style, ...config.langs.flatMap(l => list[l])])];
  /* 전부 읽은 다음에 쓴다. 중간에 실패해도 새 파일과 옛 파일이 섞이지 않는다 */
  const bytes = await Promise.all(names.map(n => readFile(resolve(from, "game", n)))), files = Object.fromEntries(names.map((n, i) => [n, hash(bytes[i])]));
  const gone = Object.keys(had).filter(n => !files[n]), changed = names.filter(n => files[n] !== had[n]).concat(gone);
  for (const [i, n] of names.entries()) { await mkdir(dirname(resolve(TO, n)), { recursive: true }); await writeFile(resolve(TO, n), bytes[i]); }
  for (const n of gone) await rm(resolve(TO, n), { force: true });
  /* 페이지에 script 태그를 직접 적는 곳(블로그)은 목록과 ?v= 숫자도 맞춘다 */
  if (changed.length) for (const [page, { lang, base }] of Object.entries(config.pages || {})) {
    const path = resolve(ROOT, page), html = await readFile(path, "utf8"), esc = base.replace(/[.]/g, "\\$&");
    const v = Math.max(0, ...[...html.matchAll(/\?v=(\d+)/g)].map(m => +m[1])) + 1, tags = new RegExp(`(?:<script src="${esc}[^"]+"></script>\\n)+`);
    if (!tags.test(html)) fail(`${page}에서 게임 script 태그를 찾지 못했어요.`);
    await writeFile(path, html.replace(tags, list[lang].map(f => `<script src="${base}${f}?v=${v}"></script>\n`).join("")).replace(new RegExp(`(href="${esc}${list.style})[^"]*"`), `$1?v=${v}"`));
  }
  if (changed.length) await writeFile(CONFIG, JSON.stringify({ ...config, commit: git("rev-parse", "HEAD"), scripts: Object.fromEntries(config.langs.map(l => [l, list[l]])), files }, null, 2) + "\n");
  console.log(changed.length ? `${config.repo} ${git("rev-parse", "--short", "HEAD")}에서 가져왔어요. 바뀐 파일: ${changed.join(", ")}` : "이미 최신이에요.");
}
