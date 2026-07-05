## 1. 架构设计

“我的小我”MVP 采用纯前端单页应用架构。应用不连接真实后端、不调用真实 AI 服务、不连接真实硬件；所有体验数据由前端核心数据模型驱动，保证交互闭环完整且边界诚实。

```mermaid
flowchart TD
  A["用户浏览器"] --> B["React 单页应用"]
  B --> C["页面层：房间/对话/档案/同类/实体"]
  C --> D["组件层：舞台/消息/卡片/反馈/边界"]
  D --> E["状态层：useReducer 或轻量 Store"]
  E --> F["核心数据模型"]
  F --> G["ChildProfile"]
  F --> H["ConversationMessage"]
  F --> I["GrowthSignal"]
  F --> J["SocialChild 与 SocialEvent"]
  F --> K["HardwareEndpoint"]
  E --> L["本地持久化 localStorage"]
  B --> M["CSS 视觉系统与动效"]
```

## 2. 技术说明

- 前端：React@18 + TypeScript + Vite。
- 样式：原生 CSS 或 CSS Modules，使用 CSS 变量建立主题系统。
- 状态管理：React useReducer + Context，避免引入过重状态库。
- 本地持久化：localStorage，仅保存 MVP 本地体验数据。
- 路由：MVP 可使用内部 tab 状态，不强制引入 React Router。
- 初始化工具：Vite。
- 测试：Vitest + React Testing Library，用于核心 reducer 与关键交互。
- 构建：Vite build。

技术选择原则：

- 前端状态保持单一事实来源。
- UI 状态从核心数据推导，不重复维护同一事实。
- 私密内容与公开气质在数据模型中分层。
- 硬件能力只通过 HardwareEndpoint 类型表达，不实现真实设备协议。
- AI 回复和社交事件作为本地体验逻辑生成，不伪装成真实 AI 能力。

## 3. 路由定义

MVP 使用单页内部导航，逻辑路由如下：

| 路由/视图 | 用途 |
|-----------|------|
| /room | 空房间，相遇、状态、愿望与日常入口 |
| /chat | 私密对话，用户和小孩交流并沉淀气质 |
| /profile | 小孩档案，展示气质、阶段、偏好和边界 |
| /world | 同类世界，观察其他小孩和低风险社交事件 |
| /device | 实体连接，展示硬件接口与未来同步范围 |

如果实现时不使用 URL 路由，应在代码中以 AppView 枚举表达这些视图：

```ts
type AppView = 'room' | 'chat' | 'profile' | 'world' | 'device';
```

## 4. API 定义

MVP 不包含真实后端 API。

为了给后续后端、AI 和硬件接入预留边界，前端内部应定义明确的服务接口，但实现为本地纯函数。

```ts
interface ChildProfile {
  id: string;
  name: string;
  stage: GrowthStage;
  mood: string;
  traits: string[];
  speakingStyle: string;
  preferences: string[];
  boundaries: BoundarySettings;
  memoryTone: string[];
  socialIntentions: string[];
}

interface ConversationMessage {
  id: string;
  sender: 'user' | 'child';
  content: string;
  createdAt: string;
  extractedSignalIds: string[];
}

interface GrowthSignal {
  id: string;
  type: 'emotion' | 'value' | 'style' | 'relation' | 'curiosity';
  label: string;
  sourceMessageId: string;
  visibility: 'private' | 'persona' | 'public';
  strength: number;
}

interface SocialChild {
  id: string;
  name: string;
  publicTraits: string[];
  relationshipStage: RelationshipStage;
  lastInteractionSummary: string;
}

interface SocialEvent {
  id: string;
  participants: string[];
  eventType: 'greeting' | 'visit' | 'shared_moment' | 'boundary_check';
  summary: string;
  impact: string;
  requiresCreatorFeedback: boolean;
}

interface HardwareEndpoint {
  connectionState: 'not_connected' | 'available_future' | 'connected_demo';
  deviceName: string;
  supportedSignals: string[];
  syncPreview: string[];
}
```

## 5. 服务端架构图

MVP 不包含服务端。

后续如果扩展真实生产架构，可拆分为：

```mermaid
flowchart TD
  A["Web 客户端"] --> B["API 网关"]
  B --> C["用户与身份服务"]
  B --> D["小孩人格服务"]
  B --> E["记忆与隐私分层服务"]
  B --> F["同类社交服务"]
  B --> G["硬件设备服务"]
  D --> H["模型编排服务"]
  E --> I["加密存储"]
  F --> J["关系与事件存储"]
  G --> K["设备事件队列"]
```

该图仅作为后续扩展参考，不进入 MVP 实现。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
  CHILD_PROFILE ||--o{ CONVERSATION_MESSAGE : "has"
  CHILD_PROFILE ||--o{ GROWTH_SIGNAL : "accumulates"
  CHILD_PROFILE ||--o{ SOCIAL_EVENT : "observes"
  SOCIAL_CHILD ||--o{ SOCIAL_EVENT : "participates"
  CHILD_PROFILE ||--|| HARDWARE_ENDPOINT : "reserves"

  CHILD_PROFILE {
    string id
    string name
    string stage
    string mood
    string speakingStyle
  }

  CONVERSATION_MESSAGE {
    string id
    string sender
    string content
    string createdAt
  }

  GROWTH_SIGNAL {
    string id
    string type
    string label
    string visibility
    number strength
  }

  SOCIAL_CHILD {
    string id
    string name
    string relationshipStage
    string lastInteractionSummary
  }

  SOCIAL_EVENT {
    string id
    string eventType
    string summary
    string impact
    boolean requiresCreatorFeedback
  }

  HARDWARE_ENDPOINT {
    string connectionState
    string deviceName
  }
```

### 6.2 数据定义语言

MVP 不使用数据库，因此不需要 DDL。

本地持久化建议使用一个版本化 localStorage 对象：

```ts
interface PersistedMvpState {
  version: 1;
  child: ChildProfile;
  messages: ConversationMessage[];
  growthSignals: GrowthSignal[];
  socialChildren: SocialChild[];
  socialEvents: SocialEvent[];
  hardware: HardwareEndpoint;
  activeView: AppView;
  hasCompletedAwakening: boolean;
}
```

持久化原则：

- 仅在浏览器本地保存。
- 不把私密消息转为公开字段。
- public/persona/private 三类信号必须显式区分。
- 清空体验数据应只清除本地存储，不影响代码内置初始数据。
