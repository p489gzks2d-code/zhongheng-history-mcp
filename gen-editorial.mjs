#!/usr/bin/env node
/**
 * 编辑说明页：/history/editorial/
 * 说明：谁编、AI 怎么参与、选谁不选谁、体例、近现代/在世人物、民族用语、更正渠道。
 */
import fs from "node:fs";
import path from "node:path";

const data = JSON.parse(fs.readFileSync("data.json", "utf8"));
const ED = data.editorial || {};
const S = ED.stats || {};
const SITE = "https://zhongheng-wangdao.com";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSS = `
:root{--paper:#FBF9F4;--ink:#1C1A17;--ink2:#5A544B;--faint:#8C857A;--accent:#B4432E;--rule:rgba(28,26,23,.12);--sans:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;--serif:"Songti SC","Noto Serif SC","Source Han Serif SC","SimSun",serif}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--paper);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.85;-webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:760px;margin:0 auto;padding:0 24px 64px}
.topnav{max-width:760px;margin:0 auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:16px 24px;font-size:13px;color:var(--faint)}
.topnav a{color:var(--faint);text-decoration:none}
.topnav .sep{opacity:.35}
header{padding:34px 0 6px}
.eyebrow{font-size:11px;letter-spacing:.18em;color:var(--accent);margin-bottom:14px}
h1{font-family:var(--serif);font-size:clamp(28px,5vw,40px);font-weight:600;line-height:1.3;letter-spacing:.02em}
.lead{margin-top:16px;font-size:14.5px;line-height:1.9;color:var(--ink2)}
h2{font-family:var(--serif);font-size:18px;font-weight:600;margin-top:38px;margin-bottom:10px;letter-spacing:.03em}
p{font-size:14.5px;line-height:1.95;color:var(--ink2);margin-bottom:10px}
ul{margin:6px 0 12px 1.2em;color:var(--ink2);font-size:14.5px;line-height:1.9}
li{margin-bottom:4px}
table{border-collapse:collapse;width:100%;margin:10px 0 16px;font-size:13.5px}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--rule);vertical-align:top;color:var(--ink2)}
th{color:var(--ink);font-weight:600}
.box{padding:14px 16px;border:1px solid var(--rule);border-radius:4px;font-size:13px;line-height:1.8;color:var(--ink2);margin:14px 0}
.box b{color:var(--ink)}
.tag{display:inline-block;margin-right:8px;padding:1px 7px;border:1px solid var(--accent);border-radius:3px;color:var(--accent);font-size:11px;letter-spacing:.06em}
.back{margin-top:36px;display:flex;gap:18px;flex-wrap:wrap;font-size:13.5px}
.back a{text-decoration:none;color:var(--accent);border-bottom:1px solid rgba(180,67,46,.3)}
footer{margin-top:40px;padding-top:18px;border-top:1px solid var(--rule);font-size:12.5px;color:var(--faint);line-height:1.9}
@media(max-width:600px){.wrap{padding:0 18px 48px}}
`;

const title = `编辑说明 · ${ED.siteName || "中衡选编·中国历史人物图谱"}`;
const desc = "谁编的、AI 怎么参与、选谁不选谁、体例与更正方式。";
const url = `${SITE}/history/editorial/`;

const L = [];
L.push(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">`);
L.push(`<meta name="viewport" content="width=device-width, initial-scale=1">`);
L.push(`<title>${esc(title)}</title>`);
L.push(`<meta name="description" content="${esc(desc)}">`);
L.push(`<link rel="canonical" href="${url}">`);
L.push(`<meta property="og:title" content="${esc(title)}">`);
L.push(`<meta property="og:description" content="${esc(desc)}">`);
L.push(`<meta property="og:url" content="${url}">`);
L.push(`<style>${CSS}</style></head><body>`);
L.push(`<nav class="topnav"><a href="/">旺岛</a><span class="sep">/</span><a href="/history/">历史图谱</a><span class="sep">/</span><span>编辑说明</span></nav>`);
L.push(`<div class="wrap"><header><div class="eyebrow">${esc(ED.siteName || "")}</div><h1>编辑说明</h1>`);
L.push(`<p class="lead">本图谱由中衡（旺岛网络）选编，AI 辅助整理。这一页说明：谁在说话、按什么标准选人、怎么写、哪些地方还没做好，以及发现错误怎么找我们。</p></header>`);

L.push(`<div class="box"><span class="tag">${esc(ED.aiLabel || "AI 辅助整理")}</span>${esc(ED.aiNote || "")}</div>`);

L.push(`<h2>一、谁编的</h2>`);
L.push(`<p>出品方：${esc(ED.publisher || "旺岛网络 · 中衡")}。选编标准、篇目、体例由中衡编辑部确定；传记正文由 AI 辅助整理，再经人工编选。每章末尾附出处，争议处标注异说。</p>`);

L.push(`<h2>二、怎么选的</h2>`);
L.push(`<p>${esc(ED.scopeNote || "")}三条标准：</p><ul>`);
for (const c of (ED.criteria || [])) L.push(`<li>${esc(c)}</li>`);
L.push(`</ul>`);
L.push(`<p>${esc(ED.exclusions || "")}</p>`);
L.push(`<table><tr><th>项目</th><th>数量</th></tr>`);
L.push(`<tr><td>人物</td><td>${S.persons} 位</td></tr>`);
L.push(`<tr><td>时代</td><td>${S.eras} 个</td></tr>`);
L.push(`<tr><td>传记章节</td><td>${S.chapters} 章</td></tr>`);
L.push(`<tr><td>章节出处</td><td>${S.sources} 条</td></tr>`);
L.push(`<tr><td>女性</td><td>${S.female} 位（${S.femalePct}%）</td></tr>`);
L.push(`<tr><td>近现代人物</td><td>${S.modern} 位（${S.modernPct}%），其中在世 ${S.living} 位</td></tr>`);
if (Array.isArray(S.topTypes) && S.topTypes.length) L.push(`<tr><td>类型分布（前 ${S.topTypes.length}）</td><td>${S.topTypes.map(([t, n]) => `${esc(t)} ${n}`).join("、")}</td></tr>`);
L.push(`</table>`);
L.push(`<p>名单本身就带着立场。这是一份偏重政治家、文学家、帝王的选本，不是"中国历史"的全部。</p>`);

L.push(`<h2>三、体例</h2>`);
L.push(`<ul>`);
L.push(`<li>人物本传用白话，按章节分写；每章末尾列出处，能核对原文的尽量注明篇名。</li>`);
L.push(`<li>传说、演义与正史分开写；有争议的记载标明"说""存疑"或并列异说。</li>`);
L.push(`<li>叙述者用第三人称。引文中的"我"属于被引者，不是编写者；编写者的判断只以"值得一说""可以算"这类说明出现，不冒充古人开口。</li>`);
L.push(`<li>每个页面都标注"AI 辅助整理"，并链接到本页；下游 AI 工具引用本图谱时，也应保留来源与这一标识。</li>`);
L.push(`</ul>`);

L.push(`<h2>四、近现代与在世人物</h2>`);
L.push(`<p>${esc(ED.reviewNote || "")}</p>`);

L.push(`<h2>五、民族与用语</h2>`);
L.push(`<p>史料原文中的"夷狄""胡虏"等称谓只在引号内出现并注明原文，叙述语言不使用贬称。涉及各民族政权的表述，以中华民族共同体为框架。</p>`);

L.push(`<h2>六、更正与联系</h2>`);
L.push(`<p>发现事实错误、出处有误或表述不当，请发邮件到 <a href="mailto:${esc(ED.contact || "")}">${esc(ED.contact || "")}</a>。经核实的更正会在页面更新，并在更新日期上体现。</p>`);
L.push(`<p>更新日期：${esc(ED.updatedAt || "")}</p>`);

L.push(`<h2>七、版权与使用</h2>`);
L.push(`<p>代码以 MIT 许可开源，图谱数据的选取与整理以 CC BY-NC-SA 4.0 许可发布；引用请署名并附回链。AI 辅助整理的内容不主张独立著作权，引用前请核对原始史料。</p>`);

L.push(`<div class="back"><a href="/history/">← 回到历史图谱</a><a href="/history/atlas/">时代总览</a><a href="/history/">人物索引</a></div>`);
L.push(`<footer>${esc(ED.siteName || "")} · 编辑说明 · <a href="/">旺岛网络</a></footer>`);
L.push(`</div></body></html>`);

const outDir = path.join(process.cwd(), "editorial-page");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "index.html"), L.join("\n"), "utf8");
console.log("generated editorial page ->", path.join(outDir, "index.html"));
