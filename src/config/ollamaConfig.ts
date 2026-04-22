// Ollama 配置
// 用于配置本地 LLM 服务的连接参数

export const OLLAMA_CONFIG = {
  // Ollama 服务地址
  baseUrl: 'http://localhost:11434',

  // 默认模型
  model: 'qwen2.5:3b-instruct',

  // 生成参数
  temperature: 0.7,  // 创造性：0.0-1.0，越高越有创意
  top_p: 0.9,        // 核采样：0.0-1.0，控制词汇多样性
  top_k: 40,         // 每次采样考虑的候选词数量
  num_predict: 256,  // 最大生成 token 数

  // 超时设置（毫秒）
  timeout: 30000,
};

// 模型配置
export const MODEL_CONFIGS = {
  'qwen2.5:3b-instruct': {
    name: 'Qwen2.5-3B-Instruct',
    description: '适合本地运行的轻量级中文模型',
    recommended: true,
  },
  'qwen2.5:7b-instruct': {
    name: 'Qwen2.5-7B-Instruct',
    description: '性能更好的中等规模模型',
    recommended: false,
  },
  'qwen2.5-coder:7b': {
    name: 'Qwen2.5-Coder-7B',
    description: '代码生成优化的模型',
    recommended: false,
  },
};

// 获取当前配置
export function getOllamaConfig() {
  return OLLAMA_CONFIG;
}

// 检查是否已配置
export function isOllamaConfigured() {
  return OLLAMA_CONFIG.baseUrl && OLLAMA_CONFIG.model;
}
