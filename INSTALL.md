# 人机协同主持系统 - 安装指南

## 快速安装

### 1. 解压项目

```bash
# 解压 zip 文件
unzip demo_pre.zip

# 进入项目目录
cd demo_pre
```

### 2. 安装依赖

```bash
npm install
```

### 3. 安装 Ollama（可选，用于 AI 生成）

#### macOS
```bash
brew install ollama
```

#### Windows / Linux
访问 https://ollama.ai/download 下载安装

#### 下载 AI 模型
```bash
ollama pull qwen2.5:3b-instruct
```

#### 启动 Ollama 服务
```bash
ollama serve
```

> **注意**：如果不安装 Ollama，系统会使用预设模板生成响应，功能仍然可用。

### 4. 启动项目

```bash
npm run dev
```

访问 http://localhost:5173/

### 4.1 低内存本地 TTS（推荐）

如果你希望“录音兜底模式”和机器人播报真正出声，且机器内存比较紧张，推荐直接用 **Piper 本地 TTS**。这条链路会常驻一个很轻的本地语音服务，比浏览器 `speechSynthesis` 更稳。

根据 Piper 官方文档，先安装 HTTP 服务依赖：

```bash
npm run tts:venv
npm run tts:install
```

再下载一套占用最小的中文音色：

```bash
npm run tts:download:zh
```

然后启动本地 TTS 服务：

```bash
npm run tts:local
```

默认会使用 `zh_CN-huayan-x_low`，模型大约 20.6 MB，适合低内存机器。

### 4.2 前端 TTS 配置

项目默认已经按本地 Piper 配好了，如果你想手动核对，可以确认 `.env.local` 里是下面这些值：

```bash
VITE_TTS_PROVIDER=piper
VITE_LOCAL_TTS_ENDPOINT=/api/local-tts
VITE_LOCAL_TTS_VOICE=zh_CN-huayan-x_low
VITE_LOCAL_TTS_PROXY_TARGET=http://127.0.0.1:5000
```

如果你改了 `.env.local` 或 `vite.config.ts`，需要重启 `npm run dev` 才会生效。

### 5. 使用系统

1. 点击左侧菜单 **"人机协同主持"** 进入控制台
2. 点击 **"开始演出"** 启动流程
3. 点击事件触发按钮（如"观众提问"）测试机器人响应
4. 台词每 10 秒自动切换一条

---

## 系统要求

- Node.js 16.x 或更高版本
- npm 8.x 或更高版本
- （可选）Ollama 用于 AI 生成

---

## 目录结构

```
demo_pre/
├── src/
│   ├── types/          # TypeScript 类型定义
│   ├── store/          # Zustand 状态管理
│   ├── services/       # API 和服务
│   ├── components/     # React 组件
│   ├── pages/          # 页面组件
│   ├── data/           # 模板和配置数据
│   └── utils/          # 工具函数
├── public/             # 静态资源
├── package.json        # 项目配置
└── README.md          # 完整文档
```

---

## 常见问题

### Q: Ollama 连接失败？
A: 确保 Ollama 服务已启动（`ollama serve`），默认地址：http://localhost:11434

### Q: 模型下载失败？
A: 检查网络连接，或使用代理：
```bash
export https_proxy=http://127.0.0.1:7890
ollama pull qwen2.5:3b-instruct
```

### Q: 端口被占用？
A: 修改 `vite.config.ts` 中的端口，或运行：
```bash
npm run dev -- --port 5174
```

### Q: 录音兜底模式还是没声音？
A: 先确认这三件事：

```bash
local-tts/.venv/bin/python -m pip show piper-tts
curl http://127.0.0.1:5000/voices
```

然后确认后台页面里 TTS 提供方显示的是 `Piper 本地 TTS`。如果 `curl` 访问失败，说明本地语音服务还没启动。

---

## 功能概览

- ✅ 10 种状态自动流转
- ✅ 16 种真实场景支持
- ✅ 12 种机器人动作
- ✅ 事件优先级管理
- ✅ 对话历史记录
- ✅ 事件日志
- ✅ LLM 智能生成 + 模板降级
