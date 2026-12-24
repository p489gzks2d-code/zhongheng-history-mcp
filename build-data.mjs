import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, "data");
globalThis.window = globalThis;

for (const f of ["eras", "persons", "timelines", "events", "traits", "objects", "pinyin"]) {
  const code = fs.readFileSync(path.join(dir, f + ".js"), "utf8");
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
if (merged) console.log("overrides merged:", merged);
