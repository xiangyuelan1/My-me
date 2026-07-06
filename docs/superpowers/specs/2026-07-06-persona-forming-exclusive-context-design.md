# 人格分身成形 + 专属上下文 + 回忆行为

## 核心定位

小我是一个 AI 生命体。它的核心不是对话，而是三个生命动词：

- **倾听**：用户放进来生活素材，小我默默吸收，记住方式而不是事件。
- **成长**：多次倾听后，某些东西从酝酿变成稳定人格侧面。成长不频繁，有稀有感和仪式感。
- **同类**：带着被允许的人格侧面去遇见相似的小我。

## 1. 分身成形机制

SelfAspect 增加生命化阶段 aspectStage：

```ts
type AspectStage = 'seed' | 'brewing' | 'formed' | 'representing';
```

- seed：一点苗头，刚从某次生活碎片里浮现
- brewing：正在酝酿，多次强化但还不够稳定
- formed：已经成形，成为小我的稳定人格侧面
- representing：可以代表用户某一面对外（分享/社交）

前端不展示数值/分数，而是：

- "刚浮现"
- "正在酝酿"
- "已经成形"
- "它可以带着这一面去看世界"

AI Agent 每次判断时根据 strength 和 evidenceCount 来推进阶段。

## 2. 专属上下文

### 2.1 AI 请求上下文

后续每次 AI 请求时带入专属上下文：

```ts
exclusiveContext: {
  recentFragmentSummaries: string[];  // 最近5条privateSummary
  selfAspects: Array<{
    label: string;
    stage: AspectStage;
    privateMeaning: string;
    publicExpression: string;
    canRepresentUser: boolean;
  }>;
  sharedSymbols: string[];  // 你们之间的暗语/私密符号
  behaviorTendencies: string[];  // 行为倾向总结
  boundaries: BoundarySettings;
}
```

### 2.2 专属上下文的五种表现形式

1. **房间物件**：只有用户知道由来的物件
2. **行为倾向**：小我的反应节奏、敏感点、回避方式
3. **暗语符号**：反复出现的词变成只有你们理解的表达
4. **偏好记忆**：小我知道用户喜欢什么靠近方式
5. **回忆行为**：小我自己偶尔想起事情

### 2.3 专属上下文不是

- 不是完整原文堆叠
- 不是对话历史
- 不是数据后台
- 不是日记总结器

## 3. 回忆行为

### 3.1 定义

小我偶尔会自己想起一些事。不是用户问了才回答，而是它自己主动浮现记忆。

### 3.2 触发时机

- 用户打开房间/养成页时，有概率触发
- 不是每次都发生（低频，比如 20-30% 概率）
- 不打扰用户，只是静静出现在界面上

### 3.3 表现形式

```text
"它今天把那封慢信又拿出来看了一会儿。"
"窗边的光和上次一样，它站了很久。"
"它摸了一下那个没打开的小盒子，然后又放回去了。"
```

### 3.4 数据来源

回忆行为基于：

- 近期 LifeFragment 的 privateSummary
- 已有 SelfAspect 的 roomManifestation
- 已有 RoomEcho 的 objectLabel 和 description
- 暗语符号列表

### 3.5 生成方式

可以是：

- 本地规则从已有数据中拼接（轻量、离线可用）
- AI 生成（更有质感，但需要调用 AI）

建议第一版用本地规则，避免频繁调用 AI。模板化但带随机组合：

```ts
`它今天又看了一眼${randomAspect.roomManifestation}。`
`${randomEcho.objectLabel}上积了一点尘，它没有擦掉。`
```

## 4. sharedSymbols（暗语符号）

### 4.1 来源

当某个 objectLabel 或 label 反复出现（≥3次关联不同碎片），自动升级为暗语符号。

### 4.2 存储

新增字段在 MvpState 中：

```ts
sharedSymbols: string[];
```

### 4.3 用途

- AI 请求时作为专属上下文
- 回忆行为优先使用暗语符号
- 小我反应时可能用暗语而不是通用词

## 5. behaviorTendencies（行为倾向）

### 5.1 来源

从 selfAspects 中推导：

- 已 formed/representing 的侧面 → 稳定行为倾向
- brewing 的侧面 → 正在浮现的倾向

### 5.2 作用

- AI 请求时带入，让小我反应越来越有专属感
- 影响回忆行为的风格
- 影响同类社交时的行为方式

## 6. 与现有系统的关系

- LifeFragment：不变，继续保存原文
- SelfAspect：增加 aspectStage 字段
- LittleSelfAgentDecision：AI 请求时带入 exclusiveContext
- RoomEcho：不变
- GrowthSignal：不变
- 前端 UI：
  - 养成页增加"回忆行为"区域
  - 档案页展示 aspectStage 的生命化表达
  - 房间偶尔显示回忆行为
- 社交：只有 representing 阶段的侧面才能对外

## 7. 不做的事

- 不做完整对话上下文窗口
- 不把原文反复喂给 AI
- 不做数据面板或规则解释
- 不做主动推送通知（回忆只在用户打开时出现）
- 不把回忆行为做成频繁干扰

## 8. 设计原则

1. 小我不是对话 AI，是生命体。生命动词：倾听、成长、同类。
2. 专属上下文 = 渗透在一切行为里的"只有你们理解的东西"。
3. 专属上下文的表现形式：房间物件、行为倾向、暗语符号、偏好记忆、回忆行为。
4. 小我会自己"回忆"，不是只有用户问它才想起来。
5. 回忆行为低频、轻量、不打扰，是打开房间时偶尔看见的。
6. 原文仍然保存给用户，但小我携带的是摘要+侧面+倾向，不是原文。
7. AI 请求时带入专属上下文（摘要、侧面、暗语、偏好），让小我的回应越来越有专属感。
8. 成长有稀有感，回忆有温度，社交有边界。
