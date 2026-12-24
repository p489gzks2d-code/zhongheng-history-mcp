import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, "data");
globalThis.window = globalThis;

const FILES = [
  "eras", "persons", "timelines", "events", "traits", "objects", "pinyin",
  "bios-all", "bios-index", "works-index", "research", "dossier",
  "scene-notes", "see-notes", "debates", "exam-points", "event-changes",
  "event-notes", "interviews", "talks", "media-notes",
];

for (const f of FILES) {
  const p = path.join(dir, f + ".js");
  if (!fs.existsSync(p)) { console.warn("missing data file:", f + ".js"); continue; }
  const code = fs.readFileSync(p, "utf8");
  vm.runInThisContext(code, { filename: f + ".js" });
}

const data = {
  eras: globalThis.HP_ERAS,
  persons: globalThis.HP_PERSONS,
  timelines: globalThis.HP_TIMELINES,
  events: globalThis.HP_EVENTS,
  traits: globalThis.HP_TRAITS,
  objects: globalThis.HP_OBJECTS,
  pinyin: globalThis.HP_PINYIN,
  bios: globalThis.HP_BIOS,
  bioIndex: globalThis.HP_BIO_INDEX,
  bioTotal: globalThis.HP_BIO_TOTAL,
  worksIndex: globalThis.HP_WORKS_INDEX,
  research: globalThis.HP_RESEARCH,
  dossier: globalThis.HP_DOSSIER,
  sceneNotes: globalThis.HP_SCENE,
  seeNotes: globalThis.HP_SEE,
  debates: globalThis.HP_DEBATES,
  examPoints: globalThis.HP_EXAM,
  eventChanges: globalThis.HP_EVENT_CHANGE,
  eventNotes: globalThis.HP_EVENT_NOTES,
  interviews: globalThis.HP_INTERVIEWS,
  talks: globalThis.HP_TALKS,
  media: globalThis.HP_MEDIA,
  mediaByEra: globalThis.HP_MEDIA_BY_ERA,
  editorial: (() => {
    const p = path.join(here, "data", "editorial.json");
    return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
  })(),
  builtAt: new Date().toISOString(),
};

// 合并 overrides/：每个 JSON 按 name 覆盖对应人物（补 timeline / works / voices / vocabulary / scale）
const ovDir = path.join(here, "overrides");
let merged = 0;
if (fs.existsSync(ovDir)) {
  for (const f of fs.readdirSync(ovDir).filter((x) => x.endsWith(".json"))) {
    const ov = JSON.parse(fs.readFileSync(path.join(ovDir, f), "utf8"));
    const p = data.persons.find((x) => x.name === ov.name);
    if (!p) { console.warn("override 未命中:", ov.name); continue; }
    Object.assign(p, ov);
    merged++;
  }
}

fs.writeFileSync(path.join(here, "data.json"), JSON.stringify(data));
console.log("eras", data.eras.length, "persons", data.persons.length,
  "timelines", Object.keys(data.timelines).length,
  "events", Object.keys(data.events).length,
  "traits", Object.keys(data.traits).length,
  "objects", data.objects.length);
console.log("bios", Object.keys(data.bios || {}).length,
  "chapters", Object.values(data.bios || {}).reduce((n, b) => n + (b.chapters || []).length, 0),
  "worksIndex", Object.keys(data.worksIndex || {}).length,
  "research", Object.keys(data.research || {}).length,
  "dossier", Object.keys(data.dossier || {}).length);
if (merged) console.log("overrides merged:", merged);
