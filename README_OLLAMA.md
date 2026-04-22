# Ollama 集成配置指南

## 1. 安装 Ollama

### macOS
```bash
brew install ollama
```

### Windows
下载并安装：https://ollama.ai/download

### Linux
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

## 2. 下载 Qwen2.5-3B-Instruct 模型

```bash
# 启动 Ollama 服务
ollama serve

# 在另一个终端下载模型
ollama pull qwen2.5:3b-instruct
```

## 3. 验证安装

```bash
# 检查模型是否已下载
ollama list

# 测试模型
ollama run qwen2.5:3b-instruct "你好"
```

## 4. 启动 Demo

```bash
# 确保 Ollama 服务正在运行
ollama serve

# 启动前端
npm run dev
```

访问 http://localhost:5173/hosting-demo

## 5. 配置说明

### 模型配置
编辑 `src/config/ollamaConfig.ts`：

```typescript
export const OLLAMA_CONFIG = {
  baseUrl: 'http://localhost:11434',  // Ollama 服务地址
  model: 'qwen2.5:3b-instruct',       // 模型名称
  temperature: 0.7,                    // 创造性
  top_p: 0.9,                          // 核采样
};
```

### 提示词配置
编辑 `src/data/prompts.ts`：

- `SYSTEM_PROMPT`: 系统提示词，定义机器人角色
- `EVENT_PROMPTS`: 各事件的提示词模板

## 6. 调试

### 检查 Ollama 服务状态
```bash
curl http://localhost:11434/api/tags
```

### 查看 Ollama 日志
```bash
ollama serve --debug
```

### 测试 API 调用
```bash
curl http://localhost:11434/api/chat -d '{
  "model": "qwen2.5:3b-instruct",
  "messages": [
    {"role": "user", "content": "你好"}
  ]
}'
```

## 7. 常见问题

### Q: 模型下载失败
A: 检查网络连接，可能需要代理

### Q: 生成响应很慢
A: 降低 `temperature` 和 `top_p` 参数

### Q: 响应不符合预期
A: 调整 `src/data/prompts.ts` 中的提示词

### Q: 降级到模板模式
A: 如果 Ollama 服务不可用，会自动降级到模板生成

## 8. 其他可用模型

```bash
# 下载其他模型
ollama pull qwen2.5:7b-instruct
ollama pull qwen2.5-coder:7b

# 修改配置使用其他模型
# 编辑 src/config/ollamaConfig.ts 中的 model 字段
```
