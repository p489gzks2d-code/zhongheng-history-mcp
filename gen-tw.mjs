#!/usr/bin/env node
/**
 * 繁体中文市场测试页：/history/zh-tw/ 及 20 位热门人物。
 * 依赖：npm i -D opencc-js
 * 输出：tw-pages/index.html、tw-pages/person/<id>/index.html
 */
import fs from "node:fs";
import path from "node:path";
import * as OpenCC from "opencc-js";
import { TW_IDS } from "./tw-ids.mjs";

const cc = OpenCC.Converter({ from: "cn", to: "tw" });
const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
const { eras, persons, timelines, events, traits, bios = {}, worksIndex = {}, research = {} } = data;
const ED = data.editorial || {};
const SITE_NAME_T = cc(ED.siteName || "中衡选编·中国历史人物图谱");
const eraById = Object.fromEntries(eras.map((e) => [e.id, e]));
const SITE = "https://zhongheng-wangdao.com";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const T = (s) => esc(cc(String(s ?? "")));
const TF = (s) => T(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

const CSS = `
:root{--paper:#FBF9F4;--ink:#1C1A17;--ink2:#5A544B;--faint:#8C857A;--accent:#B4432E;--rule:rgba(28,26,23,.12);--sans:-apple-system,BlinkMacSystemFont,"PingFang TC","Microsoft JhengHei",sans-serif;--serif:"Songti TC","Noto Serif TC","Source Han Serif TC","PMingLiU",serif}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.85;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:760px;margin:0 auto;padding:0 24px 64px}
.topnav{max-width:760px;margin:0 auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:16px 24px;font-size:13px;color:var(--faint)}
.topnav a{color:var(--faint);text-decoration:none}
.topnav a:hover{color:var(--ink)}
.topnav .sep{opacity:.35}
header.masthead{padding:34px 0 0}
.eyebrow{font-size:11px;letter-spacing:.18em;color:var(--accent);margin-bottom:14px}
h1{font-family:var(--serif);font-size:clamp(28px,5vw,40px);font-weight:600;line-height:1.3;letter-spacing:.02em}
.alias{margin-top:8px;font-size:14px;color:var(--faint)}
.meta{margin-top:14px;display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--ink2)}
.meta span+span::before{content:"·";margin-right:14px;color:rgba(28,26,23,.25)}
.tagline{margin-top:18px;font-family:var(--serif);font-size:18px;color:var(--accent);line-height:1.6}
.editorial-note{margin-top:22px;padding:13px 16px;border:1px solid var(--rule);border-radius:4px;font-size:12.5px;line-height:1.8;color:var(--ink2);background:rgba(28,26,23,.02)}
.editorial-note .tag{display:inline-block;margin-right:8px;padding:1px 7px;border:1px solid var(--accent);border-radius:3px;color:var(--accent);font-size:11px;letter-spacing:.06em}
.editorial-note a{color:var(--accent);text-decoration:none;border-bottom:1px solid rgba(180,67,46,.3)}
h2{font-family:var(--serif);font-size:18px;font-weight:600;margin-top:40px;margin-bottom:14px;letter-spacing:.03em}
p.body{font-size:15px;line-height:1.9;color:var(--ink2)}
.src{font-size:12.5px;color:var(--faint);margin-top:6px}
ol.tl{list-style:none;margin-top:6px}
ol.tl li{position:relative;padding:10px 0 10px 100px;border-top:1px solid rgba(28,26,23,.07);font-size:14.5px;line-height:1.8}
ol.tl li:last-child{border-bottom:1px solid rgba(28,26,23,.07)}
ol.tl .y{position:absolute;left:0;top:10px;width:92px;font-family:var(--serif);font-size:13px;color:var(--accent);letter-spacing:.02em}
ol.tl .n{display:block;font-size:12.5px;color:var(--faint);margin-top:2px}
ul.plain{list-style:none}
ul.plain li{padding:9px 0;border-top:1px solid rgba(28,26,23,.07);font-size:14.5px;line-height:1.8;color:var(--ink2)}
ul.plain li:last-child{border-bottom:1px solid rgba(28,26,23,.07)}
ul.plain b{color:var(--ink);font-weight:600}
.rel a.tagname{text-decoration:none;border-bottom:1px solid rgba(28,26,23,.15)}
.rel a.tagname:hover{color:var(--accent)}
.works li b{font-family:var(--serif);font-size:15px}
.works .ln{display:block;color:var(--faint);font-size:13px;margin-top:2px}
.siblings{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.siblings a{display:inline-block;padding:5px 11px;border:1px solid var(--rule);border-radius:99px;font-size:13px;text-decoration:none;color:var(--ink2)}
.siblings a:hover{border-color:var(--accent);color:var(--accent)}
.back{margin-top:36px;display:flex;gap:18px;flex-wrap:wrap;font-size:13.5px}
.back a{text-decoration:none;color:var(--accent);border-bottom:1px solid rgba(180,67,46,.3)}
footer{margin-top:40px;padding-top:18px;border-top:1px solid var(--rule);font-size:12.5px;color:var(--faint);line-height:1.9}
.bio-book{margin-top:4px;padding:18px 20px;border-left:2px solid var(--accent);background:rgba(180,67,46,.04);font-size:14px;color:var(--ink2);line-height:1.85}
.bio-book b{font-family:var(--serif);color:var(--ink);font-size:16px}
.bio-chapter{margin-top:34px}
.bio-chapter h3{font-family:var(--serif);font-size:18px;font-weight:600;line-height:1.5;margin:0 0 12px;letter-spacing:.02em}
.bio-chapter p{font-size:15px;line-height:1.95;color:var(--ink2);margin:0 0 10px}
.bio-chapter blockquote{margin:10px 0 12px;padding:8px 14px;border-left:2px solid var(--rule);font-family:var(--serif);font-size:15.5px;color:var(--ink);line-height:1.85}
.bio-chapter strong{color:var(--ink);font-weight:600}
.bio-src{margin-top:14px;padding-top:10px;border-top:1px dashed var(--rule);font-size:12.5px;color:var(--faint);line-height:1.8}
.bio-src b{display:block;font-weight:500;letter-spacing:.08em;margin-bottom:4px}
.research-box{margin-top:8px;padding:16px 20px;border:1px solid var(--rule);border-radius:4px;font-size:14px;line-height:1.85;color:var(--ink2)}
.research-box b{font-family:var(--serif);font-size:16px;color:var(--ink)}
.langbar{display:flex;gap:10px;margin-top:12px;font-size:13px}
.langbar a{padding:3px 10px;border:1px solid var(--rule);border-radius:99px;text-decoration:none;color:var(--ink2)}
.langbar a.on{border-color:var(--accent);color:var(--accent)}
@media(max-width:600px){.wrap{padding:0 18px 48px}ol.tl li{padding-left:78px}ol.tl .y{width:72px;font-size:12px}}
`;

function renderBio(bio, p) {
  if (!bio || !Array.isArray(bio.chapters) || !bio.chapters.length) return "";
  const L = [];
  L.push(`<h2>傳記${bio.subtitle ? `：${T(bio.subtitle)}` : ""}</h2>`);
  L.push(`<div class="bio-book"><b>《${T(bio.title || p.name)}》</b>${bio.meta ? ` ${T(bio.meta)}` : ""} · 共 ${bio.chapters.length} 章</div>`);
  for (const c of bio.chapters) {
    L.push(`<div class="bio-chapter" id="ch-${c.n}"><h3>${esc(c.n)}. ${T(c.title || "")}</h3>`);
    for (const para of (c.body || [])) {
      const t = String(para);
      if (t.startsWith("> ")) L.push(`<blockquote>${TF(t.slice(2))}</blockquote>`);
      else L.push(`<p>${TF(t)}</p>`);
    }
    if (Array.isArray(c.sources) && c.sources.length) {
      L.push(`<div class="bio-src"><b>本章出處</b>${c.sources.map((s) => `- ${T(s)}`).join("<br>")}</div>`);
    }
    L.push(`</div>`);
  }
  return L.join("\n");
}

function renderPerson(p) {
  const era = eraById[p.eraId];
  const tl = (Array.isArray(p.timeline) && p.timeline.length) ? p.timeline : timelines[p.id];
  const ev = events[p.id];
  const tr = (Array.isArray(p.character) && p.character.length) ? p.character : traits[p.id];
  const bio = bios[p.id];
  const works = [];
  {
    const seen = new Set();
    for (const w of [...(Array.isArray(p.works) ? p.works : []), ...(Array.isArray(worksIndex[p.id]) ? worksIndex[p.id] : [])]) {
      const key = String(w.title || "").replace(/[《》\s]/g, "");
      if (!key || seen.has(key)) continue;
      seen.add(key); works.push(w);
    }
  }
  const rnote = research[p.id];
  const relations = Array.isArray(p.relations) ? p.relations : [];
  const sources = Array.isArray(p.sources) ? p.sources : [];
  const qs = Array.isArray(p.questions) ? p.questions : [];

  const nameT = cc(p.name);
  const eraT = cc(era?.name || "");
  const title = `${nameT} · ${eraT} · ${SITE_NAME_T}`;
  const desc = `${nameT}（${cc(p.bornText || "")}），${eraT}${(p.types || []).length ? " · " + p.types.map(cc).join("、") : ""}。${cc(p.tagline || "")}`.slice(0, 150);
  const url = `${SITE}/history/zh-tw/person/${p.id}/`;
  const urlHans = `${SITE}/history/person/${p.id}/`;

  const L = [];
  L.push(`<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="UTF-8">`);
  L.push(`<meta name="viewport" content="width=device-width, initial-scale=1">`);
  L.push(`<title>${esc(title)}</title>`);
  L.push(`<meta name="description" content="${esc(desc)}">`);
  L.push(`<link rel="canonical" href="${url}">`);
  L.push(`<link rel="alternate" hreflang="zh-Hans" href="${urlHans}">`);
  L.push(`<link rel="alternate" hreflang="zh-Hant" href="${url}">`);
  L.push(`<link rel="alternate" hreflang="x-default" href="${urlHans}">`);
  L.push(`<meta property="og:title" content="${esc(nameT + (p.tagline ? " · " + cc(p.tagline) : ""))}">`);
  L.push(`<meta property="og:description" content="${esc(desc)}">`);
  L.push(`<meta property="og:url" content="${url}">`);
  L.push(`<meta property="og:type" content="article">`);
  L.push(`<meta property="og:locale" content="zh_TW">`);
  L.push(`<style>${CSS}</style>`);
  const ld = { "@context": "https://schema.org", "@type": "Person", name: nameT, alternateName: p.alias ? cc(p.alias) : undefined, description: p.tagline ? cc(p.tagline) : undefined, url, inLanguage: "zh-Hant-TW", dateModified: ED.updatedAt || undefined, publisher: { "@type": "Organization", name: cc("旺岛网络"), alternateName: cc("中衡"), url: SITE }, isPartOf: { "@type": "CollectionPage", name: SITE_NAME_T, url: `${SITE}/history/zh-tw/` } };
  L.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
  L.push(`</head><body>`);
  L.push(`<nav class="topnav"><a href="/">旺島</a><span class="sep">/</span><a href="/history/">歷史圖譜</a><span class="sep">/</span><a href="/history/zh-tw/">繁體</a><span class="sep">/</span>${esc(eraT)}<span class="sep">/</span><span>${esc(nameT)}</span></nav>`);
  L.push(`<div class="wrap">`);
  L.push(`<header class="masthead">`);
  L.push(`<div class="eyebrow">${esc(eraT)}${era?.range ? " · " + T(era.range) : ""}</div>`);
  L.push(`<h1>${esc(nameT)}</h1>`);
  if (p.alias) L.push(`<div class="alias">${T(p.alias)}</div>`);
  L.push(`<div class="meta">`);
  if (p.bornText) L.push(`<span>${T(p.bornText)}</span>`);
  if ((p.types || []).length) L.push(`<span>${esc(p.types.map(cc).join(" / "))}</span>`);
  if (p.gender) L.push(`<span>${T(p.gender)}</span>`);
  L.push(`</div>`);
  if (p.tagline) L.push(`<div class="tagline">${T(p.tagline)}</div>`);
  L.push(`<div class="langbar"><a href="${urlHans}">简体</a><a class="on" href="${url}">繁體</a></div>`);
  L.push(`<div class="editorial-note"><span class="tag">${T(ED.aiLabel || "AI 辅助整理")}</span>本頁由中衡（旺島網路）選編，AI 輔助整理；史料出處與爭議處隨文標註。<a href="/history/editorial/">編輯說明與更正方式</a>。</div>`);
  if (bio && bio.editorNote) L.push(`<div class="editorial-note"><p>${T(bio.editorNote)}</p></div>`);
  L.push(`</header>`);

  if (p.background) {
    L.push(`<h2>這個人</h2><p class="body">${T(p.background)}</p>`);
    if (p.backgroundSource) L.push(`<p class="src">出處：${T(p.backgroundSource)}</p>`);
  }
  if (p.choice) L.push(`<h2>關鍵選擇</h2><p class="body">${T(p.choice)}</p>`);
  const bioHtml = renderBio(bio, p);
  if (bioHtml) L.push(bioHtml);

  if (Array.isArray(tl) && tl.length) {
    L.push(`<h2>一生</h2><ol class="tl">`);
    for (const t of tl) L.push(`<li><span class="y">${T(t.year || "")}</span><span class="e">${T(t.event || "")}</span>${t.note ? `<span class="n">${T(t.note)}</span>` : ""}</li>`);
    L.push(`</ol>`);
  }
  if (Array.isArray(ev) && ev.length) {
    L.push(`<h2>同期大事</h2><ul class="plain">`);
    for (const e of ev) L.push(`<li><b>${T(e.y || "")} ${T(e.t || "")}</b>：${T(e.n || "")}</li>`);
    L.push(`</ul>`);
  }
  if (Array.isArray(tr) && tr.length) {
    L.push(`<h2>性格</h2><ul class="plain">`);
    for (const t of tr) L.push(`<li><b>${T(t.label || "")}</b>：${T(t.evidence || "")}</li>`);
    L.push(`</ul>`);
  }
  if (works.length) {
    L.push(`<h2>作品</h2><ul class="plain works">`);
    for (const w of works) {
      const form = w.genre || w.form;
      const lines = Array.isArray(w.lines) ? w.lines.join(" / ") : String(w.lines || "");
      L.push(`<li><b>《${T(w.title || "")}》</b>${w.year ? `（${T(w.year)}）` : ""}${form ? ` ${T(form)}` : ""}${lines ? `<span class="ln">${T(lines.replace(/\n/g, " / "))}</span>` : ""}${w.note ? `<span class="ln">${T(w.note)}</span>` : ""}</li>`);
    }
    L.push(`</ul>`);
  }
  if (rnote) {
    L.push(`<h2>研究筆記</h2>`);
    L.push(`<div class="research-box"><b>${T(rnote.title || "")}</b>${rnote.finding ? `<p style="margin-top:8px">${T(rnote.finding)}</p>` : ""}${rnote.blocked ? `<p style="margin-top:8px;color:var(--faint)">卡在哪：${T(rnote.blocked)}</p>` : ""}</div>`);
  }
  if (qs.length) {
    L.push(`<h2>可以繼續想的問題</h2><ul class="plain">`);
    for (const q of qs) L.push(`<li>${T(q)}</li>`);
    L.push(`</ul>`);
  }
  if (relations.length) {
    const linked = relations.map((r) => {
      const t = persons.find((x) => x.name === r.name);
      const nm = t ? `<a class="tagname" href="/history/zh-tw/person/${t.id}/">${esc(cc(r.name))}</a>` : esc(cc(r.name));
      return `<li><b>${nm}</b>（${T(r.relation || "")}）：${T(r.note || "")}</li>`;
    });
    L.push(`<h2>關係</h2><ul class="plain rel">${linked.join("")}</ul>`);
  }
  if (sources.length) {
    L.push(`<h2>出處</h2><ul class="plain">`);
    for (const s of sources) L.push(`<li>${s.level ? `[${esc(s.level)}] ` : ""}${T(s.claim || "")} —— ${T(s.source || "")}</li>`);
    L.push(`</ul>`);
  }
  const sibs = persons.filter((x) => x.eraId === p.eraId && x.id !== p.id).slice(0, 12);
  if (sibs.length) {
    L.push(`<h2>同一時代的人</h2><div class="siblings">`);
    for (const s of sibs) {
      const isTw = TW_IDS.includes(s.id);
      L.push(`<a href="${isTw ? `/history/zh-tw/person/${s.id}/` : `/history/person/${s.id}/`}">${esc(cc(s.name))}</a>`);
    }
    L.push(`</div>`);
  }
  L.push(`<div class="back"><a href="/history/zh-tw/">← 回到繁體目錄</a><a href="/history/">簡體歷史圖譜</a><a href="/zhongheng/">遇到自己的事，去中衡問 ›</a></div>`);
  L.push(`<footer>${esc(SITE_NAME_T)} · ${esc(nameT)} · <a href="/history/zh-tw/">繁體目錄</a> · <a href="/history/editorial/">編輯說明</a> · <a href="/">旺島網路</a></footer>`);
  L.push(`</div></body></html>`);
  return L.join("\n");
}

const outDir = path.join(process.cwd(), "tw-pages");
fs.rmSync(outDir, { recursive: true, force: true });
const list = TW_IDS.map((id) => persons.find((p) => p.id === id)).filter(Boolean);
for (const p of list) {
  const dir = path.join(outDir, "person", p.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderPerson(p), "utf8");
}

const hub = [];
hub.push(`<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="UTF-8">`);
hub.push(`<meta name="viewport" content="width=device-width, initial-scale=1">`);
hub.push(`<title>${esc(SITE_NAME_T)} · 繁體中文</title>`);
hub.push(`<meta name="description" content="${esc(SITE_NAME_T)}：198 位人物，每人一部完整傳記，帶出處。先開放 20 位熱門人物的繁體中文頁。">`);
hub.push(`<link rel="canonical" href="${SITE}/history/zh-tw/">`);
hub.push(`<link rel="alternate" hreflang="zh-Hans" href="${SITE}/history/">`);
hub.push(`<link rel="alternate" hreflang="zh-Hant" href="${SITE}/history/zh-tw/">`);
hub.push(`<link rel="alternate" hreflang="x-default" href="${SITE}/history/">`);
hub.push(`<style>${CSS}</style></head><body>`);
hub.push(`<nav class="topnav"><a href="/">旺島</a><span class="sep">/</span><a href="/history/zh-tw/">繁體歷史圖譜</a></nav>`);
hub.push(`<div class="wrap"><header class="masthead"><div class="eyebrow">${esc(SITE_NAME_T)}</div><h1>繁體中文 · 首批 20 位</h1>`);
hub.push(`<p class="body" style="margin-top:16px">198 位人物，每人一部完整傳記，共 1164 章。目前先上線 20 位熱門人物的繁體中文頁，其餘內容仍為簡體。 <a href="/history/">切換簡體版</a></p>`);
hub.push(`<div class="editorial-note"><span class="tag">${T(ED.aiLabel || "AI 辅助整理")}</span>本頁由中衡（旺島網路）選編，AI 輔助整理。繁體頁為簡體原文之字形轉換，未做台灣用語改寫；選編標準與更正方式見<a href="/history/editorial/">編輯說明</a>。</div></header>`);
hub.push(`<h2>人物</h2><ul class="plain">`);
for (const p of list) {
  hub.push(`<li><b><a href="/history/zh-tw/person/${p.id}/">${esc(cc(p.name))}</a></b>（${esc(cc(p.bornText || ""))}）— ${T(p.tagline || "")}</li>`);
}
hub.push(`</ul>`);
hub.push(`<div class="back"><a href="/history/">簡體歷史圖譜</a><a href="/zhongheng/">遇到自己的事，去中衡問 ›</a></div>`);
hub.push(`<footer>${esc(SITE_NAME_T)} · 繁體中文 · <a href="/history/editorial/">編輯說明</a> · <a href="/">旺島網路</a></footer>`);
hub.push(`</div></body></html>`);
fs.writeFileSync(path.join(outDir, "index.html"), hub.join("\n"), "utf8");
console.log("generated tw pages:", list.length, "hub +", list.length, "persons ->", outDir);
