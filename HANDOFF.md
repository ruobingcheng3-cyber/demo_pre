# 人机协同主持系统交接文档

## 1. 项目概览

本项目是一个“人类主持人与机器人共同主持活动”的前端 Demo 控制系统，当前示例场景为“智云 X1 智能手表新品发布会”。它用于演示活动流程编排、主持台词推进、现场突发事件处理、机器人应答生成、后台人工审核/接管、抽奖和回放分析等能力。

项目当前更接近产品原型/演示系统，不是完整生产系统。活动、脚本、参与者、回放等核心数据主要来自本地 mock；机器人回复可接入本地 Ollama，也可以在模型不可用时走模板兜底。

## 2. 目标用户与典型使用场景

目标用户：

- 产品/方案同事：用于对外演示“人机协同主持”的完整链路。
- 现场导演/控台人员：模拟控制活动状态、触发现场事件、观察机器人响应。
- 后台运营人员：模拟人工审核机器人输出、注入实时指令、启用兜底或人工接管。

典型场景：

- 新品发布会、晚会、路演、展厅讲解等需要“人类主持 + AI/机器人助手”协同控场的活动。
- 主持人正在按脚本推进，现场出现观众沉默、观众提问、主持人纠正、设备卡顿、抽奖异常等情况，系统生成机器人补位话术，并根据风险决定是否需要后台确认。

## 3. 当前功能范围

已具备的演示功能：

- 活动总览：展示一个 mock 活动，入口为脚本编辑和控制台。
- 流程编辑：展示流程树、脚本列表和单句台词属性。
- 人机协同主持控制台：支持开始演出、下一环节、暂停、继续、抽奖切换、返回主线、结束、重置。
- 自动台词推进：开始演出后每 10 秒自动切换下一句台词。
- 现场事件触发：支持无人回应、少量回应、观众起哄、观众提问、观众质疑、主持人补充/纠正/接管、抽奖设备卡顿、中奖者没反应、时间超时等。
- 机器人响应：优先调用 Ollama 本地模型生成；失败时使用内置模板兜底。
- 后台管理：支持运行状态查看、待播内容审批、实时指令/记忆注入、脚本实时编辑、录音兜底、人工接管。
- 本地 TTS：默认配置 Piper 本地 TTS，也支持浏览器 SpeechSynthesis。
- 抽奖面板：展示候选名单、抽奖动画和结果。
- 回放分析：存在页面和组件，当前更偏演示数据。

尚未完整生产化的部分：

- 没有真实后端，`src/api/mockApi.ts` 使用本地延迟和 mock 数据模拟接口。
- 没有账号、权限、多活动管理、审计日志持久化。
- 脚本编辑和后台干预状态主要在前端内存中维护，刷新页面会丢失。
- 机器人动作、真实机器人控制、舞台设备、音频设备均为模拟或本地能力。
- 回放分析没有接真实事件采集与持久化链路。

## 4. 页面与路由

主路由在 `src/App.tsx`：

- `/activities`：活动总览。
- `/activities/:id/script`：流程/脚本编辑。
- `/activities/:id/lottery`：抽奖面板。
- `/activities/:id/replay`：回放分析。
- `/hosting-console`：人机协同主持控制台，核心演示页。
- `/hosting-demo`：重定向到 `/hosting-console`。
- `/admin`：后台管理页。
- `/activities/:id/console`：重定向到 `/hosting-console`。

建议演示顺序：

1. 进入 `/activities`，说明当前 demo 活动。
2. 进入“流程编辑”，展示脚本结构和台词属性。
3. 进入 `/hosting-console`，点击“开始演出”，观察台词推进。
4. 触发“观众提问”或“主持人补充”，说明机器人生成与审核机制。
5. 切到 `/admin`，展示待播审批、后台记忆、兜底和人工接管。
6. 回到控制台，继续推进到抽奖或返回主线。

## 5. 关键业务逻辑

### 5.1 状态机

状态机定义在 `src/utils/stateMachine.ts`，主要状态包括：

- `idle`：待机。
- `flow1`：开场欢迎。
- `flow2`：节目/互动段或产品亮点介绍。
- `transition`：准备抽奖。
- `lottery`：抽奖中。
- `returning`：抽奖结束后回主线。
- `flow3`：收尾总结。
- `pause`：暂停。
- `emergency`：应急模式。
- `finished`：已结束。

状态管理在 `src/store/consoleStore.ts`，负责：

- 当前状态与上一状态。
- 当前台词索引。
- 脚本播放、自动播放、下一句。
- 事件日志。
- 动态改写、插入、覆盖和跳转台词。

### 5.2 机器人响应

响应入口在 `src/services/responseGenerator.ts`：

- 首先按事件类型取得机器人动作。
- 尝试调用 Ollama 生成回复。
- 如果 Ollama 不可用或生成失败，自动回落到内置模板。

Ollama 客户端和配置：

- 客户端：`src/services/ollamaClient.ts`
- 配置：`src/config/ollamaConfig.ts`
- 提示词：`src/data/prompts.ts`

当前默认模型为 `qwen2.5:3b-instruct`。

### 5.3 待播审批与控场策略

核心 store 在 `src/store/hostingStore.ts`，策略在 `src/services/controlPolicy.ts`。

策略原则：

- 常规低风险事件，如无人回应、少量回应、观众起哄、抽奖设备卡顿，可自动播报。
- 观众提问、观众质疑、主持人补充/纠正/接管等中高风险事件，需要后台确认。
- 后台实时建议、纠正/指令类记忆、脚本改写、人工接管或兜底模式下，默认需要确认或禁止自动播报。

后台页面 `src/pages/AdminPage.tsx` 展示待播队列、运行态、兜底和人工接管。

### 5.4 本地 TTS

TTS 服务在 `src/services/ttsService.ts`，配置在 `src/config/ttsConfig.ts`。

默认 `.env.example`：

```bash
VITE_TTS_PROVIDER=piper
VITE_LOCAL_TTS_ENDPOINT=/api/local-tts
VITE_LOCAL_TTS_VOICE=zh_CN-huayan-x_low
VITE_LOCAL_TTS_PROXY_TARGET=http://127.0.0.1:5000
```

Vite 在 `vite.config.ts` 中把 `/api/local-tts` 代理到本地 Piper HTTP 服务。

## 6. 数据与配置

主要 mock 数据：

- `src/data/mockActivity.ts`：活动信息、参与者名单、应急话术。
- `src/data/mockScript.ts`：智云 X1 发布会脚本。
- `src/data/eventTemplates.ts`：事件对应动作/模板。
- `src/data/eventRegistry.ts`：事件注册与是否打断等信息。
- `src/data/scenarioTemplates.ts`：场景模板。
- `src/api/mockApi.ts`：模拟 API。

脚本字段重点：

- `segmentId`：所属流程，如 `flow1`、`flow2`、`flow3`。
- `lineId`：台词唯一标识。
- `speaker`：`humanHost` 或 `robotAssistant`。
- `text`：台词文本。
- `emotion`、`pauseMs`、`estimatedSpeakSec`、`actionTags`、`voice`：用于演示语音和动作属性。
- `canInterrupt`、`nextNodeId`：用于流程控制扩展。

## 7. 本地运行方式

基础运行：

```bash
npm install
npm run dev
```

默认访问：

```bash
http://localhost:5173/
```

构建：

```bash
npm run build
```

预览构建产物：

```bash
npm run preview
```

可选：启动 Ollama

```bash
ollama serve
ollama pull qwen2.5:3b-instruct
```

可选：启动本地 Piper TTS

```bash
npm run tts:venv
npm run tts:install
npm run tts:download:zh
npm run tts:local
```

如果不启动 Ollama，机器人仍会使用模板兜底；如果不启动 Piper，可改 `.env.local` 使用浏览器 TTS：

```bash
VITE_TTS_PROVIDER=browser
```

## 8. 技术栈

- React 18
- TypeScript
- Vite 5
- React Router
- Zustand
- Tailwind CSS
- 可选本地 LLM：Ollama
- 可选本地 TTS：Piper

项目别名：

- `@` 指向 `src`

## 9. 目录说明

```text
src/
  api/          mock API
  components/   页面组件和通用组件
  config/       Ollama、TTS 等配置
  data/         mock 活动、脚本、提示词、事件模板
  pages/        路由页面
  services/     LLM、TTS、脚本分析、控场策略等服务
  store/        Zustand 状态管理
  types/        TypeScript 类型
  utils/        状态机、日志等工具
```

## 10. 交接重点与风险

需要重点提醒接手同事：

- 当前仓库存在较多未提交改动，接手前建议先确认 Git 状态，避免误覆盖他人改动。
- 本项目不是后端联调版本，业务数据和 API 都是前端 mock。
- 控制台、后台管理和脚本编辑共享 Zustand 内存状态，刷新会丢失运行态。
- Ollama 和 Piper 都是本地可选依赖，演示前要提前检查服务是否启动。
- 如果要对外演示“AI 实时生成”，建议提前启动 Ollama 并验证响应速度；否则现场会走模板兜底。
- 如果要演示“真实出声”，建议提前启动 Piper TTS，并确认浏览器允许音频播放。
- 自动播放节奏目前写死为 10 秒一条，适合 demo，不一定适合真实晚会。
- “机器人动作”目前主要是状态/标签/面板展示，没有接真实硬件执行。

## 11. 建议下一步

若继续做产品化，建议优先级如下：

1. 后端化：活动、脚本、参与者、事件日志、回放数据持久化。
2. 权限与角色：导演、主持人、后台运营、观察者分权。
3. 脚本版本管理：支持活动前定稿、活动中临时改写、活动后复盘。
4. LLM 网关：封装模型供应商、超时、重试、敏感词和安全审核。
5. TTS/机器人控制抽象：把语音、动作、表情、设备状态统一成可替换适配层。
6. 现场稳定性：增加网络断连、模型超时、音频失败、设备失败的明确状态和兜底流程。
7. 回放分析：沉淀时间线、事件原因、人工干预、机器人输出和最终话术效果。
8. 演示内容配置化：让活动主题、产品名、脚本、抽奖名单无需改代码即可替换。

## 12. 常用文件速查

- 产品说明：`README.md`
- 安装说明：`INSTALL.md`
- Ollama 说明：`README_OLLAMA.md`
- 路由入口：`src/App.tsx`
- 控制台页面：`src/pages/HostingConsolePage.tsx`
- 后台页面：`src/pages/AdminPage.tsx`
- 状态机：`src/utils/stateMachine.ts`
- 控制台状态：`src/store/consoleStore.ts`
- 人机协同状态：`src/store/hostingStore.ts`
- 后台状态：`src/store/adminStore.ts`
- 运行态状态：`src/store/runtimeStore.ts`
- 机器人生成：`src/services/responseGenerator.ts`
- 控场策略：`src/services/controlPolicy.ts`
- TTS 服务：`src/services/ttsService.ts`
- 活动 mock：`src/data/mockActivity.ts`
- 脚本 mock：`src/data/mockScript.ts`

## 13. 当前验证状态

交接文档整理时已执行：

```bash
npm run build
```

结果：通过。该命令包含 TypeScript 编译和 Vite 生产构建。
