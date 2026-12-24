import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({
  command: "node",
  args: ["server.mjs"],
});
const client = new Client({ name: "smoke-test", version: "0.1.0" });
await client.connect(transport);

const { tools } = await client.listTools();
console.log("tools:", tools.map((t) => t.name).join(", "));

async function call(name, args) {
  const r = await client.callTool({ name, arguments: args });
  return r.content.map((c) => c.text).join("\n");
}

const a = await call("list_eras", {});
console.log("\n--- list_eras ---\n" + a.slice(0, 260));

const b = await call("list_persons", { eraId: "song" });
console.log("\n--- list_persons(song) ---\n" + b.slice(0, 320));

const c = await call("get_person", { name: "苏轼" });
console.log("\n--- get_person(苏轼) ---\n" + c.slice(0, 700));

const d = await call("get_person", { name: "王安石" });
console.log("\n--- get_person(王安石) ---\n" + d.slice(0, 420));

const e = await call("search", { keyword: "变法" });
console.log("\n--- search(变法) ---\n" + e.slice(0, 420));

const f = await call("get_object", { name: "耒耜" });
console.log("\n--- get_object(耒耜) ---\n" + f.slice(0, 300));

const g = await call("get_bio", { name: "白居易" });
console.log("\n--- get_bio(白居易) 目录 ---\n" + g.slice(0, 300));

const h = await call("get_bio", { name: "白居易", chapter: 1 });
console.log("\n--- get_bio(白居易, 1) ---\n" + h.slice(0, 360));

const i = await call("get_research", { name: "岳飞" });
console.log("\n--- get_research(岳飞) ---\n" + i.slice(0, 240));

const j = await call("get_dossier", { name: "靖康之变" });
console.log("\n--- get_dossier(靖康之变) ---\n" + j.slice(0, 240));

await client.close();
console.log("\nOK");
