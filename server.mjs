#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(fs.readFileSync(path.join(__dirname, "data.json"), "utf8"));
const { eras, persons, timelines, events, traits, objects } = raw;

const eraById = Object.fromEntries(eras.map((e) => [e.id, e]));
const personById = Object.fromEntries(persons.map((p) => [p.id, p]));

const norm = (s) => String(s ?? "").trim().toLowerCase();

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

function personFull(p) {
  const L = [];
  L.push(`# ${p.name}${p.alias ? `（${p.alias}）` : ""}`);
  L.push(`${p.bornText || ""} · ${eraById[p.eraId]?.name || p.eraId} · ${(p.types || []).join("、")}${p.gender ? ` · ${p.gender}` : ""}`);
  if (p.tagline) L.push(`一句话：${p.tagline}`);
  if (p.eraId && eraById[p.eraId]) {
    const era = eraById[p.eraId];
    L.push(`时代：${era.name}（${era.range || ""}）· ${era.trait || ""}`);
  }
  if (p.background) {
    L.push(`\n## 这个人\n${p.background}`);
    if (p.backgroundSource) L.push(`（出处：${p.backgroundSource}）`);
  }
  if (p.choice) L.push(`\n关键选择：${p.choice}`);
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
  if (Array.isArray(p.works) && p.works.length) {
    L.push(`\n## 作品`);
    for (const w of p.works) {
      L.push(`- 《${w.title || ""}》${w.year ? `（${w.year}）` : ""}${w.form ? ` ${w.form}` : ""}${w.lines ? `\n  ${String(w.lines).replace(/\n/g, " / ").slice(0, 120)}` : ""}`);
    }
  }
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

const server = new McpServer({
  name: "history-atlas",
  version: "0.1.0",
});

server.tool(
  "list_eras",
  "列出中国历史图谱的十二个时代（id、名称、时间范围、时代特点、时代之问）",
  {},
  async () => ({
    content: [{
      type: "text",
      text: eras.map((e) => `${e.id} · ${e.name}（${e.range || ""}）\n  ${e.trait || ""}\n  问：${e.question || ""}`).join("\n\n"),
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
    const rows = list.slice(0, lim).map(brief);
    return {
      content: [{
        type: "text",
        text: `共 ${total} 人，显示前 ${Math.min(lim, total)} 位：\n` + rows.join("\n"),
      }],
    };
  }
);

server.tool(
  "get_person",
  "按姓名或拼音 id 查一位历史人物的完整资料：生平、时间线、同期大事、性格、作品、关系、出处。",
  { name: z.string().describe("人物姓名或 id，如 苏轼 / sushi / 辛弃疾") },
  async ({ name }) => {
    const p = findPerson(name);
    if (!p) {
      return { content: [{ type: "text", text: `没有找到「${name}」。可以用 list_persons 看看这个时代有哪些人。` }] };
    }
    return { content: [{ type: "text", text: personFull(p) }] };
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
      content: [{ type: "text", text: out.length ? out.join("\n\n") : `没有找到与「${keyword}」相关的内容。` }],
    };
  }
);

server.tool(
  "list_objects",
  "列出图谱里的器物谱（24 件），可按时时代或类别筛选。",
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
        text: list.map((o) => `${o.name}（${o.kind || ""} · ${eraById[o.eraId]?.name || o.eraId}）：${o.question || ""}`).join("\n"),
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
    return { content: [{ type: "text", text: L.join("\n") }] };
  }
);

const transport = new StdioServerTransport();
server.connect(transport)
  .then(() => console.error("history-atlas MCP server running (stdio)"))
  .catch((e) => { console.error(e); process.exit(1); });
