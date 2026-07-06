export type AppView = 'room' | 'chat' | 'profile' | 'world' | 'device';

export type GrowthStage = '未成形' | '依恋期' | '探索期' | '表达期';

export type RelationshipStage = '陌生期' | '朋友期' | '搭档期' | '羁绊期' | '亲密期';

export type SignalVisibility = 'private' | 'persona' | 'public';

export type ResponseKind = 'heard' | 'placed' | 'grown' | 'explore';

export type SelfAspectAxis = 'relation' | 'emotion' | 'aesthetic' | 'boundary' | 'curiosity' | 'rhythm';

export type AspectStage = 'seed' | 'brewing' | 'formed' | 'representing';

export interface LifeFragment {
  id: string;
  rawContent: string;
  privateSummary: string;
  fragmentMood: string;
  createdAt: string;
  sourceType: 'text' | 'image' | 'voice' | 'link';
  privacy: 'private';
  processingState: ResponseKind | 'archived';
  linkedEchoIds: string[];
  linkedSignalIds: string[];
  linkedAspectIds: string[];
}

export interface SelfAspect {
  id: string;
  axis: SelfAspectAxis;
  label: string;
  stage: AspectStage;
  visibility: SignalVisibility;
  strength: number;
  evidenceFragmentIds: string[];
  privateMeaning: string;
  publicExpression: string;
  roomManifestation: string;
  socialExpression: string;
  canRepresentUser: boolean;
}

export interface LittleSelfAgentDecision {
  absorption: ResponseKind;
  roomIntent: {
    effect: 'glow' | 'temporary_object' | 'stable_object' | 'path';
    objectLabel?: string;
    atmosphere?: string;
    visibleChange: string;
  };
  profileIntent?: {
    trait: string;
    visibility: SignalVisibility;
    record: string;
  };
  socialIntent?: {
    readiness: 'none' | 'observe' | 'greet' | 'visit';
    publicTraits: string[];
    needsConsent: boolean;
    sceneSeed?: string;
  };
  lifeFragmentIntent?: {
    saveRaw: boolean;
    privateSummary: string;
    fragmentMood: string;
  };
  selfAspectIntent?: {
    action: 'none' | 'reinforce' | 'emerge';
    axis: SelfAspectAxis;
    label: string;
    privateMeaning: string;
    publicExpression: string;
    canRepresentUser: boolean;
    roomManifestation?: string;
    socialExpression?: string;
    visibility?: SignalVisibility;
  };
  boundary: string;
}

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
    responseKind?: ResponseKind;
  };
}

export interface AlphaAwakeningResult {
  id: string;
  title: string;
  visibleChange: string;
  trait: string;
  objectLabel: string;
  growthRecord: string;
  privacyNote: string;
  nextAction: string;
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

export interface RoomEcho {
  id: string;
  kind: Exclude<ResponseKind, 'grown'>;
  label: string;
  description: string;
  objectLabel?: string;
  createdAt: string;
  sourceMessageId: string;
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
  sourceEchoId?: string;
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
  roomEchoes: RoomEcho[];
  lifeFragments: LifeFragment[];
  selfAspects: SelfAspect[];
  socialChildren: SocialChild[];
  socialEvents: SocialEvent[];
  sharedSymbols: string[];
  hardware: HardwareEndpoint;
  activeView: AppView;
  hasCompletedAwakening: boolean;
  latestAlphaResult?: AlphaAwakeningResult;
  isSendingMessage?: boolean;
  aiStatus?: 'idle' | 'using-ai' | 'fallback' | 'error';
  aiNotice?: string;
}
