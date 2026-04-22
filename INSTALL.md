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

---

## 功能概览

- ✅ 10 种状态自动流转
- ✅ 16 种真实场景支持
- ✅ 12 种机器人动作
- ✅ 事件优先级管理
- ✅ 对话历史记录
- ✅ 事件日志
- ✅ LLM 智能生成 + 模板降级
