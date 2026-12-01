// data/shop.json → index.html + partials/*.html 생성 (+ 제목 폰트 서브셋 링크)
// 사용: npm run build
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";
import { C, stampShape, icon } from "./illustrations.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(await readFile(path.join(root, "data/shop.json"), "utf8"));
const { shop, designers, menu } = data;

// ---------- 유틸 ----------
const isTodo = (v) => typeof v === "string" && v.trim().startsWith("TODO");
const has = (v) => v !== undefined && v !== null && v !== "" && !isTodo(v);
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const won = (n) => n.toLocaleString("en-US");
// 가격 표기 통일: 35,000원 / 39,000 / 45,000 / 55,000 / 65,000원
const price = (p) => (Array.isArray(p) ? p.map(won).join(" / ") : won(p)) + "원";
const range = (p) => (Array.isArray(p) ? `${won(Math.min(...p))}~${won(Math.max(...p))}원` : price(p));
const minOf = (p) => (Array.isArray(p) ? Math.min(...p) : p);
const findItem = (list, name) => list.find((it) => it.item === name);
const asOf = (d) => (d ? d.slice(0, 7).replace("-", ".") + " 기준" : "");

function countTodos(node, trail = "", out = []) {
  if (isTodo(node)) out.push(trail);
  else if (Array.isArray(node)) node.forEach((v, i) => countTodos(v, `${trail}[${i}]`, out));
  else if (node && typeof node === "object")
    for (const [k, v] of Object.entries(node)) countTodos(v, trail ? `${trail}.${k}` : k, out);
  return out;
}

// 이미지 태그: 실제 크기를 읽어 width/height 명시 (CLS 방지), 기본 lazy
const sizeCache = new Map();
async function imgSize(src) {
  if (!sizeCache.has(src)) {
    const m = await sharp(path.join(root, src)).metadata();
    sizeCache.set(src, [m.width, m.height]);
  }
  return sizeCache.get(src);
}
async function img(src, alt, cls, eager = false) {
  const [w, h] = await imgSize(src);
  const load = eager ? `fetchpriority="high"` : `loading="lazy"`;
  const hidden = alt ? "" : ` aria-hidden="true"`;
  return `<img src="${esc(src)}" alt="${esc(alt)}" width="${w}" height="${h}" ${load} decoding="async" class="${esc(cls)}"${hidden}>`;
}

// 예약/지도 링크 확인 전 임시 연결: 네이버 지도 "수원역 네일요" 검색 결과 (지어낸 링크 아님)
const NAVER_SEARCH = "https://map.naver.com/p/search/" + encodeURIComponent("수원역 네일요");
const bookingUrl = has(shop.naver_booking_url) ? shop.naver_booking_url : NAVER_SEARCH;
const mapUrl = has(shop.naver_map_url) ? shop.naver_map_url : NAVER_SEARCH;
const pending = `<span class="pending">준비 중</span>`;
const phone = has(shop.phone) ? shop.phone : null;
const phoneHref = phone ? `tel:${phone.replace(/[^0-9+]/g, "")}` : bookingUrl;

// ---------- 메뉴판 파티셜 (다방 메뉴판 + 점선 리더) ----------
const menuMeta = {
  nail: { title: "NAIL", sub: "손 시술" },
  pedi: { title: "PEDI", sub: "발 시술" },
  option: { title: "OPTION", sub: "추가 옵션" },
};
function menuPartial(key) {
  const rows = menu[key]
    .map(
      (it) => `
  <li class="menu-row${Array.isArray(it.price) ? " menu-row-multi" : ""}">
    <span class="menu-name">${esc(it.item)}</span>
    <span class="menu-leader" aria-hidden="true"></span>
    <span class="menu-price">${esc(price(it.price))}</span>
  </li>`
    )
    .join("");
  const m = menuMeta[key];
  return `
<div class="flex items-baseline justify-between border-b-2 border-choc pb-3">
  <p class="font-retro text-3xl text-teal">${m.title}</p>
  <p class="font-bold">${m.sub}</p>
</div>
<ul class="mt-2">${rows}
</ul>`;
}

// ---------- 디자이너 파티셜 (아치 창문 + 스탬프 평점) ----------
const designerLooks = [
  { frame: C.mustard, sticker: "images/stickers/flower-pink.webp" },
  { frame: C.teal, sticker: "images/stickers/daisy.webp" },
  { frame: C.rose, sticker: "images/stickers/sparkle-teal.webp" },
  { frame: C.burnt, sticker: "images/stickers/heart.webp" },
  { frame: C.mustard, sticker: "images/stickers/sparkle-mustard.webp" },
];
const fmtRating = (r) => (Number.isInteger(r) ? r.toFixed(1) : String(r));
const ratingDate = asOf(data.designers_source?.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? shop.checked_at);

async function designersPartial() {
  const cards = [];
  for (const [i, d] of designers.entries()) {
    const look = designerLooks[i % designerLooks.length];
    const link = has(d.booking_url) ? d.booking_url : bookingUrl;
    const tags = d.tags.map((t) => `<li class="tag bg-cream">#${esc(t)}</li>`).join("");
    const who = d.title === "디자이너" ? `${d.name} 선생님` : d.name;
    const photo = has(d.photo)
      ? await img(d.photo, `${d.name} ${d.title} 일러스트`, "size-full object-cover object-top")
      : "";
    cards.push(`
  <li class="designer-card">
    <div class="relative">
      <div class="arch" style="background-color:${look.frame}">
        ${photo}
      </div>
      ${await img(look.sticker, "", "sticker left-1 top-1 w-14 -rotate-12")}
      <div class="stamp" role="img" aria-label="평점 ${fmtRating(d.rating)}점, 리뷰 ${won(d.reviews)}개">
        ${stampShape(C.mustard)}
        <span class="relative text-lg font-black leading-none">★${fmtRating(d.rating)}</span>
        <span class="relative mt-0.5 text-[11px] font-bold leading-none">리뷰 ${won(d.reviews)}</span>
      </div>
    </div>
    <div class="flex flex-1 flex-col px-5 pb-5 pt-3">
      <p class="flex items-baseline gap-2"><span class="font-display text-3xl">${esc(d.name)}</span><span class="font-bold text-teal">${esc(d.title)}</span></p>
      <p class="mt-2 leading-relaxed">${esc(d.intro)}</p>
      <ul class="mt-3 flex flex-wrap gap-1.5 text-sm font-bold" aria-label="전문 분야">${tags}</ul>
      <div class="mt-auto pt-5"><a href="${esc(link)}" target="_blank" rel="noopener" class="btn btn-primary">${icon.calendar} ${esc(who)} 예약</a></div>
    </div>
  </li>`);
  }
  return `<ul class="designer-grid">${cards.join("")}
</ul>
<p class="mt-8 text-center text-sm">평점·리뷰 수: 네이버 예약 ${esc(ratingDate)} · 변동될 수 있어요 · 프로필 이미지는 일러스트예요</p>`;
}

// ---------- index 조각 ----------
const gel = findItem(menu.nail, "젤 원컬러");
const ext = findItem(menu.nail, "연장 10P");
const artHand = findItem(menu.nail, "이달의 아트");
const artFoot = findItem(menu.pedi, "이달의 아트");
const lastMonth = findItem(menu.option, "지난달 이달아");

async function artCard(label, en, it, bg, sticker) {
  return `
        <article class="card relative">
          <div class="relative flex min-h-36 items-center justify-between gap-4 rounded-t-[1.4rem] border-b-2 border-choc p-6" style="background-color:${bg}">
            <div class="halftone-light absolute inset-0 rounded-t-[1.4rem]" aria-hidden="true"></div>
            <div class="relative">
              <p class="font-retro text-2xl">${en}</p>
              <h3 class="font-display text-4xl">${label} 이달의 아트</h3>
            </div>
            ${await img(sticker, "", "relative -my-10 w-32 shrink-0 rotate-6 sm:w-36")}
          </div>
          <div class="p-6">
            <p class="text-sm font-bold">가격대</p>
            <p class="mt-1 text-3xl font-black tabular-nums">${esc(range(it.price))}</p>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="${label} 이달의 아트 단계별 가격">
              ${it.price.map((p) => `<li class="tag bg-cream tabular-nums">${won(p)}원</li>`).join("")}
            </ul>
          </div>
        </article>`;
}
const artCards = [
  artHand && (await artCard("손", "Hand", artHand, C.rose, "images/stickers/hand-reach.webp")),
  artFoot && (await artCard("발", "Pedi", artFoot, C.mustard, "images/stickers/nails.webp")),
]
  .filter(Boolean)
  .join("");

const hoursText = has(shop.hours) && !Array.isArray(shop.hours) ? shop.hours : "";
const infoRow = (ic, label, value, extra = "") => `
              <div class="flex gap-3">
                <dt class="info-icon">${ic}<span class="sr-only">${label}</span></dt>
                <dd class="min-w-0 flex-1">
                  <p class="text-sm font-bold text-teal" aria-hidden="true">${label}</p>
                  <p class="text-lg font-semibold leading-snug">${value}</p>${extra}
                </dd>
              </div>`;
const infoRows = [
  infoRow(
    icon.pin,
    "주소",
    has(shop.address) ? esc(shop.address) : pending,
    has(shop.address)
      ? `\n                  <button type="button" class="copy-btn" data-copy="${esc(shop.address)}">${icon.copy}<span>주소 복사</span></button>`
      : ""
  ),
  infoRow(icon.clock, "영업시간", hoursText ? esc(hoursText) : pending),
  infoRow(icon.phone, "전화", phone ? `<a class="underline decoration-2 underline-offset-4" href="${esc(phoneHref)}">${esc(phone)}</a>` : pending),
  infoRow(
    icon.insta,
    "인스타그램",
    has(shop.instagram_url) ? `<a class="underline decoration-2 underline-offset-4" href="${esc(shop.instagram_url)}" target="_blank" rel="noopener">${esc(shop.instagram_handle)}</a>` : pending
  ),
].join("");

const unit = (has(shop.address) && shop.address.match(/(\S+호)$/)?.[1]) || "";

const vars = {
  name: esc(shop.name),
  name_en: esc(shop.name_en),
  specialty_text: esc(shop.specialty.join(" · ")),
  booking_url: esc(bookingUrl),
  map_url: esc(mapUrl),
  insta_url: esc(shop.instagram_url ?? NAVER_SEARCH),
  insta_handle: esc(shop.instagram_handle ?? ""),
  address: esc(has(shop.address) ? shop.address : ""),
  unit: esc(unit),
  phone: esc(phone ?? ""),
  phone_href: esc(phoneHref),
  phone_btn: `<a href="${esc(phoneHref)}" class="btn btn-ghost">${icon.phone} 전화</a>`,
  hours_text: esc(hoursText),
  hero_src: esc(data.images.hero),
  logo_src: esc(data.images.logo),
  gel_price: esc(price(gel.price)),
  ext_price: esc(price(ext.price)),
  art_hand_from: esc(won(minOf(artHand.price)) + "원"),
  art_hand_range: esc(range(artHand.price)),
  last_month_note: lastMonth ? ` (지난달 이달아 ${esc(price(lastMonth.price))})` : "",
  menu_note: "가격 출처: 네일요 공식 메뉴판. 디자인·길이·제거 여부에 따라 달라질 수 있어요.",
  menu_checked: esc(asOf(data.menu_checked_at).replace(" 기준", "")),
  art_cards: artCards,
  info_rows: infoRows,
  pin_icon: icon.pin,
  phone_icon: icon.phone,
  insta_icon: icon.insta,
  calendar_icon: icon.calendar,
  train_icon: icon.train,
  shop_icon: icon.shop,
};

// ---------- 렌더 ----------
let html = await readFile(path.join(root, "src/index.template.html"), "utf8");

// {{img:경로|alt|class|eager}} → <img> (alt 비우면 장식용)
const imgTags = [...html.matchAll(/\{\{img:([^|}]+)\|([^|}]*)\|([^|}]*)(?:\|(eager))?\}\}/g)];
for (const m of imgTags) html = html.replace(m[0], await img(m[1], m[2], m[3], m[4] === "eager"));

html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (k === "font_links") return m; // 마지막에 채움
  if (!(k in vars)) throw new Error(`템플릿 변수 없음: ${k}`);
  return vars[k];
});

const partials = {
  "menu-nail.html": menuPartial("nail"),
  "menu-pedi.html": menuPartial("pedi"),
  "menu-option.html": menuPartial("option"),
  "designers.html": await designersPartial(),
};

// 제목 폰트 서브셋: 실제로 쓰인 글자만 요청 (.eyebrow/.tab 은 CSS에서 font-retro 적용)
function glyphs(cls, sources) {
  const re = new RegExp(`class="[^"]*\\b${cls}\\b[^"]*"[^>]*>([^<]*)<`, "g");
  const set = new Set("0123456789");
  for (const src of sources)
    for (const [, txt] of src.matchAll(re))
      for (const ch of txt.replace(/&amp;/g, "&").replace(/&#39;/g, "'")) if (ch.trim()) set.add(ch);
  return [...set].sort().join("");
}
const allSources = [html, ...Object.values(partials)];
const fontUrl = (family, text) =>
  `https://fonts.googleapis.com/css2?family=${family}&display=swap&text=${encodeURIComponent(text)}`;
html = html.replace(
  "{{font_links}}",
  [
    // CSS에서 @apply 로 폰트를 입히는 클래스도 함께 수집
    `<link rel="stylesheet" href="${esc(fontUrl("Black+Han+Sans", glyphs("(?:font-display|route-title)", allSources)))}">`,
    `<link rel="stylesheet" href="${esc(fontUrl("Shrikhand", glyphs("(?:font-retro|eyebrow|tab|route-no)", allSources)))}">`,
  ].join("\n  ")
);

// ---------- 쓰기 ----------
const partialDir = path.join(root, "partials");
await mkdir(partialDir, { recursive: true });
for (const f of await readdir(partialDir)) if (f.endsWith(".html") && !(f in partials)) await rm(path.join(partialDir, f));
const banner = "<!-- 자동 생성 파일: data/shop.json 수정 후 npm run build -->\n";
await writeFile(path.join(root, "index.html"), html);
for (const [file, body] of Object.entries(partials)) await writeFile(path.join(partialDir, file), banner + body.trim() + "\n");

const todos = countTodos(data);
console.log(`✔ index.html + partials ${Object.keys(partials).length}개 생성`);
console.log(todos.length ? `⚠ TODO ${todos.length}개 (임시 네이버 검색 링크로 연결):\n  - ${todos.join("\n  - ")}` : "✔ TODO 0개");
