#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(fs.readFileSync(path.join(__dirname, "data.json"), "utf8"));
const {
  eras, persons, timelines, events, traits, objects,
  bios = {}, bioTotal = {}, worksIndex = {}, research = {}, dossier = {},
} = raw;

const eraById = Object.fromEntries(eras.map((e) => [e.id, e]));
const personById = Object.fromEntries(persons.map((p) => [p.id, p]));

const norm = (s) => String(s ?? "").trim().toLowerCase();
const SITE = "https://zhongheng-wangdao.com";
const HISTORY_URL = `${SITE}/history/`;
const ED = raw.editorial || {};
const POLICY_URL = ED.editorialUrl || `${SITE}/history/editorial/`;
const ATTRIBUTION = `企划：中衡（旺岛网络）选编，${ED.aiLabel || "AI 辅助整理"}；引用请核对原始史料。编辑说明与更正：${POLICY_URL}`;
const personUrl = (p) => `${SITE}/history/person/${p.id}/`;
const withSource = (text, url = HISTORY_URL) => `${text}\n\n来源：${url}\n${ATTRIBUTION}`;

function findPerson(q) {
  const k = norm(q);
  if (!k) return null;
  let p = personById[k] || persons.find((x) => x.name === q.trim());
  if (p) return p;
  p = persons.find((x) => norm(x.name) === k);
  if (p) return p;
  p = persons.find((x) => norm(x.name).includes(k) || norm(x.alias || "").includes(k));
  return p || null;
}

function findObject(q) {
  const k = norm(q);
  if (!k) return null;
  return objects.find((o) => norm(o.name) === k) ||
    objects.find((o) => norm(o.name).includes(k)) || null;
}

function brief(p) {
  const era = eraById[p.eraId]?.name || p.eraId;
  const types = (p.types || []).join("、");
  return `${p.name}（${p.bornText || "生卒不详"}）· ${era} · ${types} — ${p.tagline || ""}`;
}

// 合并旧 works 字段与新的 worksIndex（标题去重）
function listWorks(p) {
  const out = [];
  const seen = new Set();
  const add = (w) => {
    const title = String(w.title || "").replace(/[《》\s]/g, "");
    if (!title || seen.has(title)) return;
    seen.add(title);
    out.push(w);
  };
  for (const w of Array.isArray(p.works) ? p.works : []) add(w);
  for (const w of Array.isArray(worksIndex[p.id]) ? worksIndex[p.id] : []) add(w);
  return out;
}

function worksBlock(p, max = 8) {
  const ws = listWorks(p);
  if (!ws.length) return "";
  const L = [`\n## 作品`];
  for (const w of ws.slice(0, max)) {
    const meta = [w.year, w.genre || w.form].filter(Boolean).join(" ");
    let lines = Array.isArray(w.lines) ? w.lines.join(" / ") : String(w.lines || "");
    lines = lines.replace(/\s*\n\s*/g, " / ");
    L.push(`- 《${w.title || ""}》${meta ? `（${meta}）` : ""}${lines ? `\n  ${lines.slice(0, 480)}` : ""}${w.note ? `\n  注：${w.note}` : ""}`);
  }
  if (ws.length > max) L.push(`（共 ${ws.length} 首/篇，以上为前 ${max} 条）`);
  return L.join("\n");
}

function personFull(p) {
  const L = [];
  L.push(`# ${p.name}${p.alias ? `（${p.alias}）` : ""}`);
  L.push(`${p.bornText || ""} · ${eraById[p.eraId]?.name || p.eraId} · ${(p.types || []).join("、")}${p.gender ? ` · ${p.gender}` : ""}`);
  if (p.tagline) L.push(`一句话：${p.tagline}`);
  if (bios[p.id]?.editorNote) L.push(`说明：${bios[p.id].editorNote}`);
  if (p.eraId && eraById[p.eraId]) {
    const era = eraById[p.eraId];
    L.push(`时代：${era.name}（${era.range || ""}）· ${era.trait || ""}`);
  }
  if (p.background) {
    L.push(`\n## 这个人\n${p.background}`);
    if (p.backgroundSource) L.push(`（出处：${p.backgroundSource}）`);
  }
  if (p.choice) L.push(`\n关键选择：${p.choice}`);
  const bio = bios[p.id];
  if (bio && Array.isArray(bio.chapters) && bio.chapters.length) {
    L.push(`\n## 完整传记`);
    L.push(`《${bio.title || p.name}》${bio.subtitle ? ` — ${bio.subtitle}` : ""}，共 ${bio.chapters.length} 章（用 get_bio 读全文，可指定 chapter 序号）`);
    L.push(bio.chapters.map((c) => `${c.n}. ${c.title}`).join(" / "));
  }
  const tl = (Array.isArray(p.timeline) && p.timeline.length) ? p.timeline : timelines[p.id];
  if (Array.isArray(tl) && tl.length) {
    L.push(`\n## 一生`);
    for (const t of tl) L.push(`- ${t.year}${t.age ? `（${t.age}）` : ""}：${t.event}${t.note ? `（${t.note}）` : ""}`);
  }
  const ev = events[p.id];
  if (Array.isArray(ev) && ev.length) {
    L.push(`\n## 同期大事`);
    for (const e of ev) L.push(`- ${e.y} ${e.t}：${e.n}`);
  }
  const tr = traits[p.id] || p.character;
  if (Array.isArray(tr) && tr.length) {
    L.push(`\n## 性格`);
    for (const t of tr) L.push(`- ${t.label}：${t.evidence}`);
  }
  const wb = worksBlock(p);
  if (wb) L.push(wb);
  if (Array.isArray(p.questions) && p.questions.length) {
    L.push(`\n## 可以继续想的问题`);
    for (const q of p.questions) L.push(`- ${q}`);
  }
  if (Array.isArray(p.relations) && p.relations.length) {
    L.push(`\n## 关系`);
    for (const r of p.relations) L.push(`- ${r.name}（${r.relation || ""}）：${r.note || ""}`);
  }
  if (Array.isArray(p.sources) && p.sources.length) {
    L.push(`\n## 出处`);
    for (const s of p.sources) L.push(`- [${s.level || "-"}] ${s.claim || ""} —— ${s.source || ""}`);
  }
  return L.join("\n");
}

function renderResearch(r) {
  const L = [`# ${r.title || "研究笔记"}`];
  if (r.aim) L.push(`\n## 要查什么\n${r.aim}`);
  if (Array.isArray(r.materials) && r.materials.length) {
    L.push(`\n## 用到的材料`);
    for (const m of r.materials) L.push(`- ${m}`);
  }
  if (r.progress) L.push(`\n## 已经查到哪\n${r.progress}`);
  if (r.blocked) L.push(`\n## 卡在哪\n${r.blocked}`);
  if (r.finding) L.push(`\n## 目前结论\n${r.finding}`);
  if (r.deep) {
    L.push(`\n## 深入一节`);
    L.push(Array.isArray(r.deep) ? r.deep.map((x) => typeof x === "string" ? `- ${x}` : `- ${x.title || ""}${x.body ? `：${Array.isArray(x.body) ? x.body.join(" ") : x.body}` : ""}`).join("\n") : String(r.deep));
  }
  return L.join("\n");
}

const server = new McpServer({
  name: "history-atlas",
  version: "0.2.2",
});

server.tool(
  "list_eras",
  "列出中国历史图谱的十二个时代（id、名称、时间范围、时代特点、时代之问）",
  {},
  async () => ({
    content: [{
      type: "text",
      text: withSource(eras.map((e) => `${e.id} · ${e.name}（${e.range || ""}）\n  ${e.trait || ""}\n  问：${e.question || ""}\n  ${HISTORY_URL}`).join("\n\n")),
    }],
  })
);

server.tool(
  "list_persons",
  "按时代或身份列出人物。不传参数时列出前 40 位。可用 eraId 限定时代，用 type 限定身份（如 文学家、政治家、军事家、思想家）。",
  {
    eraId: z.string().optional().describe("时代 id，如 song / tang / ming，可先用 list_eras 查"),
    type: z.string().optional().describe("身份，如 文学家 / 政治家 / 工匠"),
    limit: z.number().int().min(1).max(200).optional().describe("返回条数，默认 40"),
  },
  async ({ eraId, type, limit }) => {
    const lim = limit ?? 40;
    let list = persons;
    if (eraId) list = list.filter((p) => p.eraId === eraId);
    if (type) list = list.filter((p) => (p.types || []).some((t) => t.includes(type)));
    const total = list.length;
    const rows = list.slice(0, lim).map((p) => `${brief(p)} — ${personUrl(p)}`);
    return {
      content: [{
        type: "text",
        text: withSource(`共 ${total} 人，显示前 ${Math.min(lim, total)} 位：\n` + rows.join("\n")),
      }],
    };
  }
);

server.tool(
  "get_person",
  "按姓名或拼音 id 查一位历史人物的完整资料：生平、时间线、同期大事、性格、作品、关系、出处，并列出完整传记的 chapters 目录。",
  { name: z.string().describe("人物姓名或 id，如 苏轼 / sushi / 辛弃疾") },
  async ({ name }) => {
    const p = findPerson(name);
    if (!p) {
      return { content: [{ type: "text", text: `没有找到「${name}」。可以用 list_persons 看看这个时代有哪些人。` }] };
    }
    return { content: [{ type: "text", text: withSource(personFull(p), personUrl(p)) }] };
  }
);

server.tool(
  "get_bio",
  "读取一位历史人物的完整传记。不传 chapter 返回全书目录；传 chapter（1 起的章号）返回该章正文与出处。",
  {
    name: z.string().describe("人物姓名或 id，如 白居易 / baijuyi"),
    chapter: z.number().int().min(1).max(20).optional().describe("章号（从 1 开始）；不传返回目录"),
  },
  async ({ name, chapter }) => {
    const p = findPerson(name);
    if (!p) return { content: [{ type: "text", text: `没有找到「${name}」。` }] };
    const b = bios[p.id];
    if (!b || !Array.isArray(b.chapters) || !b.chapters.length) {
      return { content: [{ type: "text", text: `${p.name} 暂无传记。` }] };
    }
    if (!chapter) {
      const L = [
        `# ${b.title || p.name}${b.subtitle ? ` — ${b.subtitle}` : ""}`,
        b.meta || "",
        `共 ${b.chapters.length} 章。用 get_bio("${p.name}", chapter=N) 读某一章。`,
        ...(b.editorNote ? [`说明：${b.editorNote}`] : []),
        "",
        ...b.chapters.map((c) => `${c.n}. ${c.title}`),
      ];
      return { content: [{ type: "text", text: withSource(L.join("\n"), personUrl(p)) }] };
    }
    const c = b.chapters.find((x) => Number(x.n) === Number(chapter)) || b.chapters[chapter - 1];
    if (!c) return { content: [{ type: "text", text: `${p.name} 的传记没有第 ${chapter} 章（共 ${b.chapters.length} 章）。` }] };
    const L = [`# ${b.title || p.name} · 第 ${c.n} 章 ${c.title}`, ""];
    for (const para of (c.body || [])) L.push(para, "");
    if (Array.isArray(c.sources) && c.sources.length) {
      L.push("## 本章出处");
      for (const s of c.sources) L.push(`- ${s}`);
    }
    if (b.editorNote) L.push(`说明：${b.editorNote}`);
    return { content: [{ type: "text", text: withSource(L.join("\n"), personUrl(p)) }] };
  }
);

server.tool(
  "get_research",
  "读取一位历史人物的研究笔记：研究要查什么、用了哪些材料、查到哪、卡在哪、目前结论。",
  { name: z.string().describe("人物姓名或 id，如 岳飞 / yuefei") },
  async ({ name }) => {
    const p = findPerson(name);
    const key = p?.id || String(name);
    const r = research[key] || research[name];
    if (!r) return { content: [{ type: "text", text: `没有找到「${name}」的研究笔记。` }] };
    const url = p ? personUrl(p) : HISTORY_URL;
    return { content: [{ type: "text", text: withSource(renderResearch(r), url) }] };
  }
);

server.tool(
  "list_dossiers",
  "列出历史事件档案（32 篇）：一件影响多人的大事，谁受了什么影响、后人怎么评。",
  {},
  async () => {
    const keys = Object.keys(dossier);
    const rows = keys.map((k) => {
      const hp = personById[dossier[k].home];
      return `- ${k}：${String(dossier[k].summary || "").slice(0, 60)} — ${hp ? personUrl(hp) : HISTORY_URL}`;
    });
    return { content: [{ type: "text", text: withSource(`共 ${keys.length} 篇事件档案：\n` + rows.join("\n")) }] };
  }
);

server.tool(
  "get_dossier",
  "读取一篇事件档案：经过摘要、对哪些人产生了什么影响、后人怎么评（带出处引文）。",
  { name: z.string().describe("事件名，如 靖康之变 / 王安石变法 / 赤壁之战") },
  async ({ name }) => {
    const k = norm(name);
    const key = Object.keys(dossier).find((x) => norm(x) === k) || Object.keys(dossier).find((x) => norm(x).includes(k));
    if (!key) return { content: [{ type: "text", text: `没有找到事件档案「${name}」。可以用 list_dossiers 看全部。` }] };
    const d = dossier[key];
    const L = [`# ${key}`, "", d.summary || ""];
    if (d.home) L.push(`主线人物：${personById[d.home]?.name || d.home}`);
    if (Array.isArray(d.impact) && d.impact.length) {
      L.push("\n## 谁受了什么影响");
      for (const it of d.impact) L.push(`- ${personById[it.id]?.name || it.id}：${it.text}`);
    }
    if (Array.isArray(d.quotes) && d.quotes.length) {
      L.push("\n## 后人怎么评");
      for (const q of d.quotes) L.push(`- ${q.who || ""}：「${q.text || ""}」${q.source ? ` —— ${q.source}` : ""}`);
    }
    const hp = personById[d.home];
    return { content: [{ type: "text", text: withSource(L.join("\n"), hp ? personUrl(hp) : HISTORY_URL) }] };
  }
);

server.tool(
  "search",
  "在人物、事件、时代、器物里按关键词搜索，返回可能相关的结果。",
  { keyword: z.string().describe("关键词，如 变法 / 靖康 / 词人 / 指南针"), limit: z.number().int().min(1).max(30).optional() },
  async ({ keyword, limit }) => {
    const k = norm(keyword);
    const lim = limit ?? 8;
    const hits = { persons: [], events: [], eras: [], objects: [] };
    for (const p of persons) {
      if (norm(`${p.name} ${p.alias || ""} ${p.tagline || ""} ${(p.background || "").slice(0, 200)}`).includes(k) ||
          (p.types || []).some((t) => norm(t).includes(k))) {
        hits.persons.push(p);
      }
    }
    for (const [pid, arr] of Object.entries(events)) {
      if (!Array.isArray(arr)) continue;
      for (const e of arr) {
        if (norm(`${e.t || ""} ${e.n || ""}`).includes(k)) {
          const p = personById[pid];
          hits.events.push({ person: p?.name || pid, y: e.y || "", t: e.t || "", n: e.n || "" });
          break;
        }
      }
    }
    for (const e of eras) {
      if (norm(`${e.name} ${e.trait || ""} ${e.question || ""}`).includes(k)) hits.eras.push(e);
    }
    for (const o of objects) {
      if (norm(`${o.name} ${o.question || ""} ${o.kind || ""} ${o.how || ""}`).includes(k)) hits.objects.push(o);
    }
    const out = [];
    if (hits.eras.length) out.push("## 时代\n" + hits.eras.map((e) => `- ${e.name}（${e.id}）：${e.trait || ""}`).join("\n"));
    if (hits.persons.length) out.push("## 人物\n" + hits.persons.slice(0, lim).map((p) => `- ${brief(p)}`).join("\n"));
    if (hits.events.length) out.push("## 事件\n" + hits.events.slice(0, lim).map((e) => `- ${e.y} ${e.t}（${e.person}条目）：${String(e.n).slice(0, 60)}`).join("\n"));
    if (hits.objects.length) out.push("## 器物\n" + hits.objects.slice(0, lim).map((o) => `- ${o.name}（${o.eraId} · ${o.kind || ""}）：${o.question || ""}`).join("\n"));
    return {
      content: [{ type: "text", text: out.length ? withSource(out.join("\n\n")) : `没有找到与「${keyword}」相关的内容。` }],
    };
  }
);

server.tool(
  "list_objects",
  "列出图谱里的器物谱（24 件），可按时代或类别筛选。",
  {
    eraId: z.string().optional().describe("时代 id"),
    kind: z.string().optional().describe("类别，如 农具 / 兵器 / 仪器"),
  },
  async ({ eraId, kind }) => {
    let list = objects;
    if (eraId) list = list.filter((o) => o.eraId === eraId);
    if (kind) list = list.filter((o) => (o.kind || "").includes(kind));
    return {
      content: [{
        type: "text",
        text: withSource(list.map((o) => `${o.name}（${o.kind || ""} · ${eraById[o.eraId]?.name || o.eraId}）：${o.question || ""} — ${HISTORY_URL}`).join("\n")),
      }],
    };
  }
);

server.tool(
  "get_object",
  "按名称查一件器物的完整资料：它解决了什么问题、怎么做、后来怎样、出处。",
  { name: z.string().describe("器物名，如 耒耜 / 指南针 / 活字印刷") },
  async ({ name }) => {
    const o = findObject(name);
    if (!o) return { content: [{ type: "text", text: `没有找到器物「${name}」。` }] };
    const era = eraById[o.eraId];
    const L = [
      `# ${o.name}`,
      `${era?.name || o.eraId} · ${o.kind || ""}`,
      `它解决什么问题：${o.question || ""}`,
      `怎么做：${o.how || ""}`,
      `怎么用：${o.move || ""}`,
      `后来：${o.later || ""}`,
      `出处：${o.source || ""}`,
    ];
    return { content: [{ type: "text", text: withSource(L.join("\n"), HISTORY_URL) }] };
  }
);

const transport = new StdioServerTransport();
server.connect(transport)
  .then(() => console.error(`history-atlas MCP server running (stdio) · bios ${Object.keys(bios).length} · chapters ${bioTotal?.chapters ?? ""}`))
  .catch((e) => { console.error(e); process.exit(1); });
