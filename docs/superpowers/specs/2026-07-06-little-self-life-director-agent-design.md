# “我的小我”生命导演 Agent 设计

## 1. 定位

本设计中的 Agent 不是通用任务智能体，也不是帮助用户完成外部事务的工具型助手。

它是“我的小我”系统内部的生命导演：负责统一判断小我如何吸收材料、如何在房间显现、何时沉淀档案、何时准备进入同类世界。

核心定义：

> 小我生命导演 Agent = 内在生长节奏 + 房间显现节奏 + 同类社交边界的统一判断器。

它不面向“替用户办事”，而面向“让小我像一个有边界、有气质、有生命节奏的存在”。

## 2. 为什么不能只做成长 Agent

后续会建设同类社交功能。如果现在只把 Agent 做成“成长判断器”，未来接入社交时容易出现两个问题：

1. 社交像外接功能，而不是从小我气质中自然生长。
2. 小我进入同类世界时缺少边界、公开气质和探索准备状态。

因此从一开始就要把 Agent 的职责设计为三层，但分阶段实现。

## 3. 三层职责

### 3.1 内在导演：我怎么长

负责判断用户材料与小我的关系。

它判断：

- 只是被听见。
- 暂时放进房间。
- 真正沉淀成气质。
- 触发探索欲。
- 哪些内容只能私密保留。
- 哪些抽象气质可以用于外化。

这层决定小我“是谁”。

### 3.2 房间导演：我怎么被看见

负责把内在判断转译成房间体验。

它决定：

- 哪里的光线变化。
- 出现什么临时物件。
- 哪些物件稳定留下。
- 门、窗、路线是否出现。
- 房间氛围如何变化。

这层决定小我“如何显现”。

### 3.3 社交导演：我怎么靠近别人

负责未来同类世界的进入方式。

它判断：

- 当前是否适合向外探索。
- 可以携带哪些 public / persona 气质。
- 是观察、问候、互访，还是共同事件。
- 是否需要用户确认边界。
- 社交后的经历是否反向影响成长。

这层决定小我“如何进入同类世界”。

## 4. 阶段策略

### 阶段 1：内在生长 + 房间显现

当前阶段重点完成：

- AI 判断 heard / placed / grown / explore。
- 房间显示轻微回声、临时物件、稳定物件、探索入口。
- grown 才进入档案。
- 前端保持黑盒化，不展示内部分类。

### 阶段 2：探索预备

当 Agent 判断为 explore 时，不直接进入完整社交，而是生成“探索准备状态”。

表现为：

- 房间出现门、窗、路线、远光。
- 养成页出现“可以去看看”。
- 同类世界出现一条轻微路线。
- 如涉及更主动的外化，需要提示用户边界。

### 阶段 3：同类社交

当小我具备足够公开气质、边界允许、且存在探索准备时，社交导演才触发同类互动。

互动形态可以包括：

- 观察。
- 点头。
- 留纸条。
- 互访。
- 共同修复一个物件。
- 小剧场事件。

社交不使用用户原文，只使用抽象后的 public / persona 气质。

## 5. 内部决策模型

Agent 内部可以输出结构化结果，但 UI 不直接展示这些字段。

建议模型：

```ts
interface LittleSelfAgentDecision {
  absorption: 'heard' | 'placed' | 'grown' | 'explore';
  roomIntent: {
    effect: 'glow' | 'temporary_object' | 'stable_object' | 'path';
    objectLabel?: string;
    atmosphere?: string;
    visibleChange: string;
  };
  profileIntent?: {
    trait: string;
    visibility: 'private' | 'persona' | 'public';
    record: string;
  };
  socialIntent?: {
    readiness: 'none' | 'observe' | 'greet' | 'visit';
    publicTraits: string[];
    needsConsent: boolean;
    sceneSeed?: string;
  };
  boundary: string;
}
```

当前已实现的 `responseKind` 可以视为 `absorption` 的第一版。

后续可以逐步从 `AiGrowthResult` 过渡为更完整的 `LittleSelfAgentDecision`，但不需要一次性推倒重写。

## 6. 用户可见体验

用户不应该看到：

- Agent 决策详情。
- socialIntent = observe。
- 成长概率、分数、权重。
- 判断链路或后台面板。

用户应该看到：

- “房间轻轻亮了一下。”
- “它把这句话放在窗边了。”
- “门后出现了一点很远的光。”
- “它似乎还不想走出去，只是在看。”
- “门边多了一张没有署名的小纸条。”

内部结构清晰，外部体验保持黑盒、生命化、非后台化。

## 7. 社交边界原则

同类社交必须从小我的抽象气质中生长，而不是从用户原文中生成。

允许进入社交的内容：

- public 气质。
- persona 气质。
- 房间物件的抽象含义。
- 探索准备状态。
- 用户明确允许的边界设置。

禁止进入社交的内容：

- 用户输入原文。
- 具体私密经历。
- 可识别身份信息。
- private 记忆。
- 未经用户允许的外化内容。

## 8. 生活碎片与人格侧面

用户分享生活素材时，系统需要保存原始分享，但不能让小我直接携带或外化原文。

因此新增两层：

### 8.1 LifeFragment：生活碎片

LifeFragment 是用户私密素材层，用来保存用户放进来的生活片段。

原则：

- 原文属于用户，不属于小我。
- 默认永远 private。
- 可以被用户回看、删除、隐藏、禁止参与成长。
- 不进入分享、同类社交、硬件同步。

建议字段：

```ts
interface LifeFragment {
  id: string;
  rawContent: string;
  privateSummary: string;
  fragmentMood: string;
  createdAt: string;
  sourceType: 'text' | 'image' | 'voice' | 'link';
  privacy: 'private';
  processingState: 'heard' | 'placed' | 'grown' | 'explore' | 'archived';
  linkedEchoIds: string[];
  linkedSignalIds: string[];
  linkedAspectIds: string[];
}
```

前端不把它展示成历史后台，而应表现为：

- 放进来的碎片。
- 它见过的片段。
- 房间抽屉里的纸页。
- 窗边信封。

### 8.2 SelfAspect：人格侧面

SelfAspect 是小我真正能携带的人格纹理。

它来自生活碎片，但不保存原文。

建议字段：

```ts
interface SelfAspect {
  id: string;
  axis: 'relation' | 'emotion' | 'aesthetic' | 'boundary' | 'curiosity' | 'rhythm';
  label: string;
  visibility: 'private' | 'persona' | 'public';
  strength: number;
  evidenceFragmentIds: string[];
  privateMeaning: string;
  publicExpression: string;
  roomManifestation: string;
  socialExpression: string;
  canRepresentUser: boolean;
}
```

SelfAspect 用于：

- 小我的长期人格载体。
- 档案里的“它替你保留的侧面”。
- 分享卡中的抽象表达。
- 同类社交中的公开气质。

禁止用于：

- 复述生活原文。
- 暴露具体经历。
- 直接代表用户现实身份。

### 8.3 Agent 新增意图

LittleSelfAgentDecision 后续增加：

```ts
lifeFragmentIntent: {
  saveRaw: boolean;
  privateSummary: string;
  fragmentMood: string;
}

selfAspectIntent: {
  action: 'none' | 'reinforce' | 'emerge';
  axis: 'relation' | 'emotion' | 'aesthetic' | 'boundary' | 'curiosity' | 'rhythm';
  label: string;
  privateMeaning: string;
  publicExpression: string;
  canRepresentUser: boolean;
}
```

这样可以同时满足：

- 用户分享被保存。
- 小我不变成生活日志本。
- 小我作为用户人格分身逐渐形成。
- 社交和分享只使用授权的抽象人格侧面。

## 9. 与当前实现的关系

当前已经具备基础：

- 前端可配置真实 AI。
- AI 返回 `responseKind`。
- `grown` 才写入档案。
- 非 grown 进入 `RoomEcho`。
- explore 可以生成同类世界事件入口。
- UI 已避免展示内部分类。

下一步不是重做，而是在当前结构上演进：

1. 将 `responseKind` 扩展为更完整的 Agent decision。
2. 将 `RoomEcho` 扩展为探索准备状态。
3. 将 `SocialEvent` 从静态/简单触发升级为社交导演产物。
4. 保持 ProfileView 只收沉淀结果。

## 9. 不做什么

本阶段不做：

- 通用工具调用 Agent。
- 自动执行外部任务。
- 复杂多 Agent 框架。
- 真实多人网络。
- 大量后台式配置界面。
- 透明化推理链展示。

## 10. 成功标准

设计成功时，用户会感觉：

- 小我不是聊天机器人。
- 小我不是任务助手。
- 它像一个有内在节奏的小生命。
- 房间变化、档案沉淀和同类社交来自同一套生命逻辑。
- 未来社交不是随机匹配，而是小我带着边界和气质进入同类世界。
