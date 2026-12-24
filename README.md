# 中衡历史图谱 MCP（zhongheng-history-mcp）

A Model Context Protocol (MCP) server for **Chinese history**. Gives Claude, Cursor, Claude Code and other MCP-capable AI tools structured access to **198 Chinese historical figures (each with a complete multi-chapter biography — 1,164 chapters), 12 eras, 198 major events, 155 timelines, 24 historical objects** — with sources.

中衡历史图谱的 MCP server。让 Claude、Cursor 这类 AI 工具直接查询 198 位中国历史人物（每人一部完整传记，共 1164 章、4701 条出处）、十二个时代、198 条同期大事、24 件器物。

> **谁在说话**：本图谱由中衡（旺岛网络）选编，**AI 辅助整理**，不是官方史书，也不是「中国历史」的全部。选编标准、未收范围、体例与更正方式见 [编辑说明](https://zhongheng-wangdao.com/history/editorial/)。工具返回自带来源链接与这一署名，引用时请一并保留。

数据来自 [中衡历史图谱](https://zhongheng-wangdao.com/history/)。每位人物都有独立的公开页面：  
`https://zhongheng-wangdao.com/history/person/<id>/`（如 `/history/person/sushi/`）

> **数据说明**
> - **198 位人物全部有完整传记**（5–10 章/人，平均 5.9 章，共 1164 章），每章附出处；96 位有作品索引。
> - 另有 199 篇研究笔记（人物形象如何被层层建构）、32 篇事件档案（一件大事影响了哪些人）。
> - 14 位还有结构化的「时间线 + 作品 + 三层 voices + 词汇 + 引用规则」（来自早期成稿与 overrides）。

## 工具（10 个）

| 工具 | 说明 |
|---|---|
| `list_eras` | 十二个时代：id、名称、时间范围、时代特点、时代之问 |
| `list_persons` | 按 `eraId` / `type` 筛选人物，或列前 N 位 |
| `get_person` | 一个人的资料：背景、时间线、同期大事、性格、作品、关系、出处，以及传记章节目录 |
| `get_bio` | 读完整传记：不传 `chapter` 返回全书目录；传 `chapter` 返回该章正文与出处 |
| `get_research` | 一个人的研究笔记：要查什么、用了哪些材料、查到哪、卡在哪、目前结论 |
| `list_dossiers` | 32 篇历史事件档案列表 |
| `get_dossier` | 一篇事件档案：经过、影响了哪些人、后人怎么评（带出处引文） |
| `search` | 在人物、事件、时代、器物里按关键词搜索 |
| `list_objects` | 器物谱：农具、兵器、仪器…… |
| `get_object` | 一件器物：解决什么问题、怎么做、后来怎样、出处 |

## 接入

需要 Node.js 18+。

### 一行运行（npm）

```bash
npx -y zhongheng-history-mcp
```

### Claude Desktop

`~/Library/Application Support/Claude/claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "zhongheng-history": {
      "command": "npx",
      "args": ["-y", "zhongheng-history-mcp"]
    }
  }
}
```

### Cursor

项目根目录 `.cursor/mcp.json`：

```json
{
  "mcpServers": {
    "zhongheng-history": {
      "command": "npx",
      "args": ["-y", "zhongheng-history-mcp"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add zhongheng-history -- npx -y zhongheng-history-mcp
```

### Claude Desktop 一键安装（.mcpb）

下载 [zhongheng-history-mcp-0.2.2.mcpb](https://github.com/p489gzks2d-code/zhongheng-history-mcp/releases/download/v0.2.2/zhongheng-history-mcp-0.2.2.mcpb)，拖进 Claude Desktop 的扩展（Extensions）设置即可。

### 从源码运行

```bash
git clone https://github.com/p489gzks2d-code/zhongheng-history-mcp.git
cd zhongheng-history-mcp
npm install
node test.mjs        # 冒烟测试：会调用全部六个工具并打印返回
node server.mjs      # 以 stdio 方式启动 MCP server
```

## 可以问它什么

- 「苏轼被贬过几次？每次之后写了什么？」
- 「宋朝有哪些财政制度？司马光和王安石怎么争的？」
- 「靖康之变涉及哪些人物？」
- 「商鞅变法的具体内容，后世怎么评价他？」
- 「历史上有哪些『改革遇到阻力』的例子？」

`get_person` 返回中会带出处字段；AI 回答时可以据此标注来源，减少编造。

## 数据说明

- `data/`：从站点下载的原始数据（21 个 JS 文件，`window.HP_*` 全局变量）：人物/事件/时代/时间线/器物/性格，以及 `bios-all.js`（198 人传记）、`works-index.js`（96 人作品）、`research.js`（199 篇研究笔记）、`dossier.js`（32 篇事件档案）等。
- `data.json`：`build-data.mjs` 合并后的统一数据（约 4 MB）。
- `overrides/`：成稿补充文件。每补一位，在 `overrides/<拼音>.json` 放一个 JSON，`npm run build:data` 会自动合并——不动原始数据，重建不丢。

数据结构要点：

| 字段 | 含义 |
|---|---|
| `bios` | 按人物 id：`title` / `subtitle` / `meta` / `chapters[]`（`n` / `title` / `body[]` / `sources[]`）/ `works` |
| `bioTotal` | `{ people: 198, chapters: 1164 }` |
| `worksIndex` | 按人物 id：作品列表（`title` / `genre` / `lines` / `note`） |
| `research` | 按人物 id：研究笔记（`aim` / `materials` / `progress` / `blocked` / `finding` / `deep`） |
| `dossier` | 按事件名：`summary` / `impact[]` / `quotes[]` |
| `status` | `full` 完整成稿（早期结构化字段）/ `stub` |
| `timeline` | 逐条年表，含 `year` / `age` / `event` / `note` |
| `voices` | `official` 正史 / `contemporary` 同时代 / `later` 后世流传 |
| `vocabulary` | 生僻词：拼音、释义 |
| `sources` | 史料出处与等级 |

### 补一位成稿

在 `overrides/` 里放一个 `{name, status: "full", timeline, works, voices, vocabulary, scale}` 的 JSON，然后：

```bash
npm run build:data
```

`scale` 写这一位在引用时要守的规矩（如「生年两说并注」「传说与史实分开」）。

### 编辑原则

- 史料与传说分开；有争议的说法注明出处与异说。
- 不编造古训；不确定的标「出处待考」。
- 引古文用通行版本，不把后世格言安到前人头上。
- 叙述者用第三人称；引文中的「我」属于被引者，编者判断不冒充古人。
- 史料中的民族贬称只在引号内出现；叙述语言保持中性。
- 近现代人物依据官方公开史料与权威出版传记整理，仅述事实；在世人物只述已公开经历。

## 与本仓库相关的其他入口

- 历史图谱主页：<https://zhongheng-wangdao.com/history/>
- 编辑说明（谁编的、选谁不选谁、更正方式）：<https://zhongheng-wangdao.com/history/editorial/>
- 时代总览 / 交互图谱：<https://zhongheng-wangdao.com/history/atlas/>
- 中衡 App（用这套史料做个人决策分析）：<https://zhongheng-wangdao.com/zhongheng/>
- SEO 静态页生成脚本：`gen-pages.mjs`（为 198 位人物生成 `/history/person/<id>/` 页面）

## 许可

- **代码**（`server.mjs`、`build-data.mjs`、`gen-pages.mjs` 等）：MIT，见 [LICENSE](./LICENSE)。
- **数据**（`data/`、`data.json`、`overrides/` 及文字描述、注解、出处整理）：  
  **CC BY-NC-SA 4.0**，见 [LICENSE-DATA](./LICENSE-DATA)。

使用数据请署名并附链接：**中衡选编·中国历史人物图谱** <https://zhongheng-wangdao.com/history/>  
商业授权请联系 <https://zhongheng-wangdao.com/>。

AI 辅助整理的内容不主张独立著作权；引用前请核对原始史料。发现错误请发邮件至 kuzeo@sina.com。
