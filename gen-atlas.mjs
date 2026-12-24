#!/usr/bin/env node
/**
 * 生成「时代总览」静态页：/history/atlas/
 * 12 个时代 + 每个时代的人物链接（指向 /history/person/<id>/）。
 */
import fs from "node:fs";
import path from "node:path";

const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
const { eras, persons } = data;
const ED = data.editorial || {};
const SITE_NAME = ED.siteName || "中衡选编·中国历史人物图谱";
const ST = ED.stats || {};

const SITE = "https://zhongheng-wangdao.com";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSS = `
:root{--paper:#FBF9F4;--ink:#1C1A17;--ink2:#5A544B;--faint:#8C857A;--accent:#B4432E;--rule:rgba(28,26,23,.12);--sans:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;--serif:"Songti SC","Noto Serif SC","Source Han Serif SC","SimSun",serif}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.8;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:820px;margin:0 auto;padding:0 24px 64px}
.topnav{max-width:820px;margin:0 auto;display:flex;gap:8px;align-items:center;padding:16px 24px;font-size:13px;color:var(--faint)}
.topnav a{color:var(--faint);text-decoration:none}
.topnav .sep{opacity:.35}
header{padding:34px 0 6px}
.eyebrow{font-size:11px;letter-spacing:.18em;color:var(--accent);margin-bottom:14px}
h1{font-family:var(--serif);font-size:clamp(28px,5vw,40px);font-weight:600;line-height:1.3;letter-spacing:.02em}
.lead{margin-top:16px;font-size:14.5px;line-height:1.9;color:var(--ink2);max-width:52em}
.era{padding:26px 0 22px;border-top:1px solid var(--rule)}
.era:first-of-type{margin-top:26px}
.era h2{font-family:var(--serif);font-size:21px;font-weight:600;letter-spacing:.02em}
.era .range{font-size:13px;color:var(--accent);margin-left:8px;font-family:var(--sans);letter-spacing:0}
.era .trait{margin-top:6px;font-size:14.5px;color:var(--ink2)}
.era .q{margin-top:4px;font-size:13.5px;color:var(--faint)}
.people{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.people a{display:inline-block;padding:5px 11px;border:1px solid var(--rule);border-radius:99px;font-size:13.5px;text-decoration:none;color:var(--ink2)}
.people a:hover{border-color:var(--accent);color:var(--accent)}
.back{margin-top:36px;display:flex;gap:18px;flex-wrap:wrap;font-size:13.5px}
.back a{text-decoration:none;color:var(--accent);border-bottom:1px solid rgba(180,67,46,.3)}
.note{margin-top:18px;padding:13px 16px;border:1px solid var(--rule);border-radius:4px;font-size:12.5px;line-height:1.8;color:var(--ink2);background:rgba(28,26,23,.02)}
.note .tag{display:inline-block;margin-right:8px;padding:1px 7px;border:1px solid var(--accent);border-radius:3px;color:var(--accent);font-size:11px;letter-spacing:.06em}
.note a{color:var(--accent);text-decoration:none;border-bottom:1px solid rgba(180,67,46,.3)}
footer{margin-top:40px;padding-top:18px;border-top:1px solid var(--rule);font-size:12.5px;color:var(--faint);line-height:1.9}
@media(max-width:600px){.wrap{padding:0 18px 48px}}
`;

const title = `时代总览 · 十二个时代 · ${SITE_NAME}`;
const desc = `${SITE_NAME}：${eras.length} 个时代，${persons.length} 位人物，按时代从上古排到现代，每人一部完整传记并带出处。`;
const url = `${SITE}/history/atlas/`;

const L = [];
L.push(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">`);
L.push(`<meta name="viewport" content="width=device-width, initial-scale=1">`);
L.push(`<title>${esc(title)}</title>`);
L.push(`<meta name="description" content="${esc(desc)}">`);
L.push(`<link rel="canonical" href="${url}">`);
L.push(`<meta property="og:title" content="${esc(title)}">`);
L.push(`<meta property="og:description" content="${esc(desc)}">`);
L.push(`<meta property="og:url" content="${url}">`);
L.push(`<meta property="og:type" content="website">`);
L.push(`<style>${CSS}</style></head><body>`);
L.push(`<nav class="topnav"><a href="/">旺岛</a><span class="sep">/</span><a href="/history/">历史图谱</a><span class="sep">/</span><span>时代总览</span></nav>`);
L.push(`<div class="wrap"><header><div class="eyebrow">${esc(SITE_NAME)}</div><h1>十二个时代</h1>`);
L.push(`<p class="lead">${esc(desc)} 点人名进入独立人物页。</p>`);
L.push(`<div class="note"><span class="tag">${esc(ED.aiLabel || "AI 辅助整理")}</span>本页由中衡（旺岛网络）选编，AI 辅助整理。${persons.length} 人中女性 ${ST.female ?? "—"} 位（${ST.femalePct ?? "—"}%）、近现代 ${ST.modern ?? "—"} 位（${ST.modernPct ?? "—"}%，含在世 ${ST.living ?? "—"} 位），类型以文学家、政治家、帝王为主；未收范围与选编标准见<a href="/history/editorial/">编辑说明</a>。</div></header>`);

for (const e of eras) {
  const ps = persons.filter((p) => p.eraId === e.id);
  L.push(`<section class="era" id="era-${esc(e.id)}">`);
  L.push(`<h2>${esc(e.name)}<span class="range">${esc(e.range || "")}</span></h2>`);
  if (e.trait) L.push(`<div class="trait">${esc(e.trait)}</div>`);
  if (e.question) L.push(`<div class="q">时代之问：${esc(e.question)}</div>`);
  if (ps.length) {
    L.push(`<div class="people">`);
    for (const p of ps) L.push(`<a href="/history/person/${esc(p.id)}/">${esc(p.name)}</a>`);
    L.push(`</div>`);
  } else {
    L.push(`<div class="q">这个时代暂无人物条目。</div>`);
  }
  L.push(`</section>`);
}

L.push(`<div class="back"><a href="/history/">← 回到历史图谱</a><a href="/history/editorial/">编辑说明</a><a href="/zhongheng/">遇到自己的事，去中衡问 ›</a></div>`);
L.push(`<footer>${esc(SITE_NAME)} · 时代总览 · <a href="/history/">十二个时代</a> · <a href="/history/editorial/">编辑说明</a> · <a href="/">旺岛网络</a></footer>`);
L.push(`</div></body></html>`);

const outDir = path.join(process.cwd(), "atlas-page");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "index.html"), L.join("\n"), "utf8");
console.log("generated atlas page ->", path.join(outDir, "index.html"), "eras", eras.length, "persons", persons.length);
