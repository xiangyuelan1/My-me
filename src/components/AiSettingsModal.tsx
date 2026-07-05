import { useEffect, useState } from 'react';
import { CheckCircle2, Settings2, X } from 'lucide-react';
import { defaultAiConfig, isAiConfigReady, loadAiConfig, saveAiConfig, type AiConfig } from '@/aiConfig';

interface AiSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function AiSettingsModal({ open, onClose }: AiSettingsModalProps) {
  const [config, setConfig] = useState<AiConfig>(defaultAiConfig);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setConfig(loadAiConfig());
      setSaved(false);
    }
  }, [open]);

  if (!open) return null;

  const update = <K extends keyof AiConfig>(key: K, value: AiConfig[K]) => {
    setConfig((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const save = () => {
    saveAiConfig(config);
    setSaved(true);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="AI 配置">
      <section className="settings-modal">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#6e5a3f]">
              <Settings2 size={18} />
              <p className="section-kicker">AI 配置</p>
            </div>
            <h2 className="mt-3 text-3xl font-light tracking-[-0.05em]">前端可插拔模型</h2>
            <p className="mt-3 text-sm leading-6 text-[#6b5c48]">支持 OpenAI-Compatible 的 /chat/completions 接口。未启用或请求失败时，会自动使用本地体验模式。</p>
          </div>
          <button className="icon-button" onClick={onClose} type="button" aria-label="关闭 AI 配置">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <label className="settings-toggle">
            <input checked={config.enabled} onChange={(event) => update('enabled', event.target.checked)} type="checkbox" />
            <span>启用 AI 生成</span>
          </label>

          <label className="settings-field">
            <span>API Base URL</span>
            <input value={config.baseUrl} onChange={(event) => update('baseUrl', event.target.value)} placeholder="https://api.deepseek.com/v1" />
          </label>

          <label className="settings-field">
            <span>API Key</span>
            <input value={config.apiKey} onChange={(event) => update('apiKey', event.target.value)} placeholder="sk-..." type="password" />
          </label>

          <label className="settings-field">
            <span>Model</span>
            <input value={config.model} onChange={(event) => update('model', event.target.value)} placeholder="deepseek-chat / gpt-4o-mini / ..." />
          </label>

          <label className="settings-field">
            <span>Temperature，可留空</span>
            <input value={config.temperature} onChange={(event) => update('temperature', event.target.value)} placeholder="留空则不发送 temperature 字段" />
          </label>
        </div>

        <div className="mt-5 rounded-3xl border border-[#ead9bd] bg-[#fff6df]/70 p-4 text-xs leading-5 text-[#715f47]">
          API Key 会保存在当前浏览器 localStorage。适合自用和小范围 Alpha 测试；正式公开产品建议改为服务端代理。
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#786852]">
            {isAiConfigReady(config) ? '配置完整，可尝试 AI 模式' : '未填完整时会使用本地体验模式'}
          </span>
          <div className="flex gap-3">
            <button className="secondary-button" onClick={onClose} type="button">取消</button>
            <button className="primary-button" onClick={save} type="button">
              保存配置 {saved ? <CheckCircle2 size={16} /> : null}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
