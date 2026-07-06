export interface AiConfig {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: string;
}

const aiConfigStorageKey = 'my-little-self:ai-config:v1';

export const defaultAiConfig: AiConfig = {
  enabled: false,
  baseUrl: '',
  apiKey: '',
  model: '',
  temperature: '',
};

export function loadAiConfig(): AiConfig {
  const raw = window.localStorage.getItem(aiConfigStorageKey);
  if (!raw) return defaultAiConfig;

  try {
    return { ...defaultAiConfig, ...(JSON.parse(raw) as Partial<AiConfig>) };
  } catch {
    return defaultAiConfig;
  }
}

export function saveAiConfig(config: AiConfig) {
  window.localStorage.setItem(aiConfigStorageKey, JSON.stringify(config));
}

export function isAiConfigReady(config: AiConfig) {
  return Boolean(config.enabled && config.baseUrl.trim() && config.apiKey.trim() && config.model.trim());
}

export function getCompletionUrl(baseUrl: string) {
  const normalized = baseUrl.trim().replace(/\/+$/, '');
  return normalized.endsWith('/chat/completions') ? normalized : `${normalized}/chat/completions`;
}

export function getProxiedCompletionUrl(baseUrl: string) {
  return `/ai-proxy?url=${encodeURIComponent(getCompletionUrl(baseUrl))}`;
}

export function parseTemperature(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    throw new Error('温度参数必须为空或数字');
  }

  return parsed;
}
