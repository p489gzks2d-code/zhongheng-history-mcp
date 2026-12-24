#!/usr/bin/env node
/**
 * 从 data.json 生成「人物独立静态页」——给搜索引擎用的真实 URL。
 * 输出：pages/<id>/index.html（部署到 /var/www/history/person/<id>/）
 * 不改 SPA 本体，只新增目录 + sitemap 片段。
 */
import fs from "node:fs";
import path from "node:path";
import { TW_IDS } from "./tw-ids.mjs";
const TW_SET = new Set(TW_IDS);

const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
const { eras, persons, timelines, events, traits, objects, bios = {}, worksIndex = {}, research = {} } = data;
const ED = data.editorial || {};
const SITE_NAME = ED.siteName || "中衡选编·中国历史人物图谱";
const AI_LABEL = ED.aiLabel || "AI 辅助整理";
const eraById = Object.fromEntries(eras.map((e) => [e.id, e]));

const SITE = "https://zhongheng-wangdao.com";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSS = `
:root{--paper:#FBF9F4;--ink:#1C1A17;--ink2:#5A544B;--faint:#8C857A;--accent:#B4432E;--rule:rgba(28,26,23,.12);--sans:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;--serif:"Songti SC","Noto Serif SC","Source Han Serif SC","SimSun",serif}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.8;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:760px;margin:0 auto;padding:0 24px 64px}
.topnav{max-width:760px;margin:0 auto;display:flex;gap:8px;align-items:center;padding:16px 24px;font-size:13px;color:var(--faint)}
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
.editorial-note p+p{margin-top:6px}
h2{font-family:var(--serif);font-size:18px;font-weight:600;margin-top:40px;margin-bottom:14px;letter-spacing:.03em}
p.body{font-size:15px;line-height:1.9;color:var(--ink2)}
.src{font-size:12.5px;color:var(--faint);margin-top:6px}
ol.tl{list-style:none;margin-top:6px}
ol.tl li{position:relative;padding:10px 0 10px 100px;border-top:1px solid rgba(28,26,23,.07);font-size:14.5px;line-height:1.8}
ol.tl li:last-child{border-bottom:1px solid rgba(28,26,23,.07)}
ol.tl .y{position:absolute;left:0;top:10px;width:92px;font-family:var(--serif);font-size:13px;color:var(--accent);letter-spacing:.02em}
ol.tl .e{color:var(--ink)}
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
@media(max-width:600px){.wrap{padding:0 18px 48px}ol.tl li{padding-left:78px}ol.tl .y{width:72px;font-size:12px}}
`;

const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

function renderBio(bio, p) {
  if (!bio || !Array.isArray(bio.chapters) || !bio.chapters.length) return "";
  const L = [];
  L.push(`<h2>传记${bio.subtitle ? `：${esc(bio.subtitle)}` : ""}</h2>`);
  L.push(`<div class="bio-book"><b>《${esc(bio.title || p.name)}》</b>${bio.meta ? ` ${esc(bio.meta)}` : ""} · 共 ${bio.chapters.length} 章</div>`);
  for (const c of bio.chapters) {
    L.push(`<div class="bio-chapter" id="ch-${c.n}"><h3>${esc(c.n)}. ${esc(c.title || "")}</h3>`);
    for (const para of (c.body || [])) {
      const t = String(para);
      if (t.startsWith("> ")) L.push(`<blockquote>${fmt(t.slice(2))}</blockquote>`);
      else L.push(`<p>${fmt(t)}</p>`);
    }
    if (Array.isArray(c.sources) && c.sources.length) {
      L.push(`<div class="bio-src"><b>本章出处</b>${c.sources.map((s) => `- ${esc(s)}`).join("<br>")}</div>`);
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

  const title = `${p.name} · ${era?.name || ""} · ${SITE_NAME}`;
  const desc = `${p.name}（${p.bornText || ""}），${era?.name || ""}${(p.types || []).length ? " · " + p.types.join("、") : ""}。${p.tagline || ""}`.slice(0, 150);
  const url = `${SITE}/history/person/${p.id}/`;

  const L = [];
  L.push(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">`);
  L.push(`<meta name="viewport" content="width=device-width, initial-scale=1">`);
  L.push(`<title>${esc(title)}</title>`);
  L.push(`<meta name="description" content="${esc(desc)}">`);
  L.push(`<link rel="canonical" href="${url}">`);
  if (TW_SET.has(p.id)) {
    L.push(`<link rel="alternate" hreflang="zh-Hant" href="${SITE}/history/zh-tw/person/${p.id}/">`);
    L.push(`<link rel="alternate" hreflang="x-default" href="${url}">`);
  }
  L.push(`<meta property="og:title" content="${esc(p.name + (p.tagline ? " · " + p.tagline : ""))}">`);
  L.push(`<meta property="og:description" content="${esc(desc)}">`);
  L.push(`<meta property="og:url" content="${url}">`);
  L.push(`<meta property="og:type" content="article">`);
  L.push(`<style>${CSS}</style>`);
  // JSON-LD
  const ld = {
    "@context": "https://schema.org", "@type": "Person",
    name: p.name, alternateName: p.alias || undefined,
    birthDate: p.born ? String(p.born) : undefined,
    deathDate: p.died ? String(p.died) : undefined,
    description: p.tagline || undefined,
    url,
    inLanguage: "zh-CN",
    dateModified: ED.updatedAt || undefined,
    publisher: { "@type": "Organization", name: "旺岛网络", alternateName: "中衡", url: SITE },
    isPartOf: { "@type": "CollectionPage", name: SITE_NAME, url: `${SITE}/history/` },
  };
  L.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
  L.push(`</head><body>`);

  L.push(`<nav class="topnav"><a href="/">旺岛</a><span class="sep">/</span><a href="/history/">历史图谱</a><span class="sep">/</span>${esc(era?.name || "")}<span class="sep">/</span><span>${esc(p.name)}</span></nav>`);
  L.push(`<div class="wrap">`);

  L.push(`<header class="masthead">`);
  L.push(`<div class="eyebrow">${esc(era?.name || "")}${era?.range ? " · " + esc(era.range) : ""}</div>`);
  L.push(`<h1>${esc(p.name)}</h1>`);
  if (p.alias) L.push(`<div class="alias">${esc(p.alias)}</div>`);
  L.push(`<div class="meta">`);
  if (p.bornText) L.push(`<span>${esc(p.bornText)}</span>`);
  if ((p.types || []).length) L.push(`<span>${esc(p.types.join(" / "))}</span>`);
  if (p.gender) L.push(`<span>${esc(p.gender)}</span>`);
  L.push(`</div>`);
  if (p.tagline) L.push(`<div class="tagline">${esc(p.tagline)}</div>`);
  L.push(`<div class="editorial-note"><span class="tag">${esc(AI_LABEL)}</span>本页由中衡（旺岛网络）选编，AI 辅助整理；史料出处与争议处随文标注。<a href="/history/editorial/">编辑说明与更正方式</a>。</div>`);
  if (bio && bio.editorNote) L.push(`<div class="editorial-note"><p>${esc(bio.editorNote)}</p></div>`);
  L.push(`</header>`);

  if (p.background) {
    L.push(`<h2>这个人</h2><p class="body">${esc(p.background)}</p>`);
    if (p.backgroundSource) L.push(`<p class="src">出处：${esc(p.backgroundSource)}</p>`);
  }
  if (p.choice) L.push(`<h2>关键选择</h2><p class="body">${esc(p.choice)}</p>`);

  const bioHtml = renderBio(bio, p);
  if (bioHtml) L.push(bioHtml);

  if (Array.isArray(tl) && tl.length) {
    L.push(`<h2>一生</h2><ol class="tl">`);
    for (const t of tl) {
      L.push(`<li><span class="y">${esc(t.year || "")}</span><span class="e">${esc(t.event || "")}</span>${t.note ? `<span class="n">${esc(t.note)}</span>` : ""}</li>`);
    }
    L.push(`</ol>`);
  }

  if (Array.isArray(ev) && ev.length) {
    L.push(`<h2>同期大事</h2><ul class="plain">`);
    for (const e of ev) L.push(`<li><b>${esc(e.y || "")} ${esc(e.t || "")}</b>：${esc(e.n || "")}</li>`);
    L.push(`</ul>`);
  }

  if (Array.isArray(tr) && tr.length) {
    L.push(`<h2>性格</h2><ul class="plain">`);
    for (const t of tr) L.push(`<li><b>${esc(t.label || "")}</b>：${esc(t.evidence || "")}</li>`);
    L.push(`</ul>`);
  }

  if (works.length) {
    L.push(`<h2>作品</h2><ul class="plain works">`);
    for (const w of works) {
      const form = w.genre || w.form;
      const lines = Array.isArray(w.lines) ? w.lines.join(" / ") : String(w.lines || "");
      L.push(`<li><b>《${esc(w.title || "")}》</b>${w.year ? `（${esc(w.year)}）` : ""}${form ? ` ${esc(form)}` : ""}${lines ? `<span class="ln">${esc(lines.replace(/\n/g, " / "))}</span>` : ""}${w.note ? `<span class="ln">${esc(w.note)}</span>` : ""}</li>`);
    }
    L.push(`</ul>`);
  }

  if (rnote) {
    L.push(`<h2>研究笔记</h2>`);
    L.push(`<div class="research-box"><b>${esc(rnote.title || "")}</b>${rnote.finding ? `<p style="margin-top:8px">${esc(rnote.finding)}</p>` : ""}${rnote.blocked ? `<p style="margin-top:8px;color:var(--faint)">卡在哪：${esc(rnote.blocked)}</p>` : ""}</div>`);
  }

  if (qs.length) {
    L.push(`<h2>可以继续想的问题</h2><ul class="plain">`);
    for (const q of qs) L.push(`<li>${esc(q)}</li>`);
    L.push(`</ul>`);
  }

  if (relations.length) {
    const linked = relations.map((r) => {
      const t = persons.find((x) => x.name === r.name);
      const nm = t ? `<a class="tagname" href="/history/person/${t.id}/">${esc(r.name)}</a>` : esc(r.name);
      return `<li><b>${nm}</b>（${esc(r.relation || "")}）：${esc(r.note || "")}</li>`;
    });
    L.push(`<h2>关系</h2><ul class="plain rel">${linked.join("")}</ul>`);
  }

  if (sources.length) {
    L.push(`<h2>出处</h2><ul class="plain">`);
    for (const s of sources) L.push(`<li>${s.level ? `[${esc(s.level)}] ` : ""}${esc(s.claim || "")} —— ${esc(s.source || "")}</li>`);
    L.push(`</ul>`);
  }

  // 同代人物
  const sibs = persons.filter((x) => x.eraId === p.eraId && x.id !== p.id).slice(0, 12);
  if (sibs.length) {
    L.push(`<h2>同一时代的人</h2><div class="siblings">`);
    for (const s of sibs) L.push(`<a href="/history/person/${s.id}/">${esc(s.name)}</a>`);
    L.push(`</div>`);
  }

  L.push(`<div class="back"><a href="/history/">← 回到历史图谱</a><a href="/zhongheng/">遇到自己的事，去中衡问 ›</a></div>`);
  L.push(`<footer>${esc(SITE_NAME)} · ${esc(p.name)} · <a href="/history/">十二个时代</a> · <a href="/history/editorial/">编辑说明</a> · <a href="/">旺岛网络</a></footer>`);
  L.push(`</div></body></html>`);

  return L.join("\n");
}

// 生成
const outDir = path.join(process.cwd(), "pages");
fs.rmSync(outDir, { recursive: true, force: true });
let n = 0;
const urls = [];
for (const p of persons) {
  if (!p.id) continue;
  const dir = path.join(outDir, p.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderPerson(p), "utf8");
  urls.push(`${SITE}/history/person/${p.id}/`);
  n++;
}
console.log("generated", n, "person pages ->", outDir);

// sitemap 片段
const today = new Date().toISOString().slice(0, 10);
const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`).join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync("sitemap-persons.xml", sm, "utf8");
console.log("sitemap-persons.xml written,", urls.length, "urls");
