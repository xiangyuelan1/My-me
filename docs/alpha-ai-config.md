# Alpha 前端 AI 配置

本项目支持在前端配置 OpenAI-Compatible 模型，用于首次唤醒和对话成长生成。

## 使用方式

1. 打开页面右上角/侧边栏的「AI 配置」。
2. 填写：
   - API Base URL，例如 `https://api.deepseek.com/v1`
   - API Key
   - Model，例如 `deepseek-chat`
   - Temperature，可留空
3. 开启「启用 AI 生成」。
4. 保存后重新发送对话即可。

## Temperature 兼容

如果 Temperature 留空，前端不会发送 `temperature` 字段，用于兼容不支持温度参数的模型。

## 安全说明

API Key 保存在当前浏览器 localStorage。该方案适合自用、演示和小范围 Alpha 测试；如果面向公开用户，建议改为服务端代理，避免 API Key 暴露。

## 回退逻辑

未配置 AI、接口失败、JSON 解析失败或浏览器 CORS 阻止请求时，页面会自动使用本地规则推导，保证 Demo 可继续体验。
