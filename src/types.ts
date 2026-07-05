export type AppView = 'room' | 'chat' | 'profile' | 'world' | 'device';

export type GrowthStage = '未成形' | '依恋期' | '探索期' | '表达期';

export type RelationshipStage = '陌生期' | '朋友期' | '搭档期' | '羁绊期' | '亲密期';

export type SignalVisibility = 'private' | 'persona' | 'public';

export interface BoundarySettings {
  socialOpenLevel: '安静观察' | '允许问候' | '允许互访';
  allowIntimacy: boolean;
  privateMemoryExternalization: false;
  hardwareSyncScope: '仅公开气质' | '公开气质与人格信号';
}

export interface ChildProfile {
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

export interface ConversationMessage {
  id: string;
  sender: 'user' | 'child';
  content: string;
  createdAt: string;
  extractedSignalIds: string[];
  meta?: {
    source?: 'ai' | 'local';
    fallbackReason?: string;
  };
}

export interface AlphaAwakeningResult {
  id: string;
  title: string;
  trait: string;
  objectLabel: string;
  privacyNote: string;
  birthCardText: string;
  source: 'ai' | 'local';
  createdAt: string;
}

export interface GrowthSignal {
  id: string;
  type: 'emotion' | 'value' | 'style' | 'relation' | 'curiosity';
  label: string;
  sourceMessageId: string;
  visibility: SignalVisibility;
  strength: number;
}

export interface SocialChild {
  id: string;
  name: string;
  publicTraits: string[];
  relationshipStage: RelationshipStage;
  lastInteractionSummary: string;
}

export interface SocialEvent {
  id: string;
  participants: string[];
  eventType: 'greeting' | 'visit' | 'shared_moment' | 'boundary_check';
  summary: string;
  impact: string;
  requiresCreatorFeedback: boolean;
  feedback?: 'like' | 'adjust' | 'tighten';
}

export interface HardwareEndpoint {
  connectionState: 'not_connected' | 'available_future' | 'connected_demo';
  deviceName: string;
  supportedSignals: string[];
  syncPreview: string[];
}

export interface MvpState {
  version: 1;
  child: ChildProfile;
  messages: ConversationMessage[];
  growthSignals: GrowthSignal[];
  socialChildren: SocialChild[];
  socialEvents: SocialEvent[];
  hardware: HardwareEndpoint;
  activeView: AppView;
  hasCompletedAwakening: boolean;
  latestAlphaResult?: AlphaAwakeningResult;
  isSendingMessage?: boolean;
  aiStatus?: 'idle' | 'using-ai' | 'fallback' | 'error';
  aiNotice?: string;
}
