import { create } from 'zustand';
import { createAlphaResult, createSignalFromAi } from './alphaLogic';
import { isAiConfigReady, loadAiConfig } from './aiConfig';
import { buildExclusiveContext, requestAiGrowth } from './aiClient';
import type { AppView, MvpState, SocialEvent } from './types';
import {
  absorbSignal,
  awakenChild,
  clearPersistedState,
  createAiChildReply,
  createExploreSocialEvent,
  createLifeFragmentFromAi,
  createRoomEchoFromAi,
  createUserMessage,
  deriveSharedSymbols,
  initialState,
  loadState,
  persistState,
  updateChildByEcho,
  updateSocialFeedback,
  upsertSelfAspect,
} from './mvpLogic';

interface MvpStore extends MvpState {
  setView: (view: AppView) => void;
  sendMessage: (content: string) => Promise<void>;
  clearAiNotice: () => void;
  giveSocialFeedback: (eventId: string, feedback: NonNullable<SocialEvent['feedback']>) => void;
  resetExperience: () => void;
}

function commit(nextState: MvpState) {
  persistState(nextState);
  return nextState;
}

export const useMvpStore = create<MvpStore>((set, get) => ({
  ...loadState(),
  setView: (activeView) => set((state) => commit({ ...state, activeView })),
  sendMessage: async (content) => {
    const trimmed = content.trim();
    if (!trimmed || get().isSendingMessage) return;

    const before = get();
    const firstAwakening = !before.hasCompletedAwakening;
    const aiConfig = loadAiConfig();

    if (!isAiConfigReady(aiConfig)) {
      set((state) =>
        commit({
          ...state,
          aiStatus: 'error',
          aiNotice: '请先完成 AI 配置。当前版本不会用本地规则伪装 AI 生成。',
        }),
      );
      return;
    }

    const userMessage = createUserMessage(trimmed);

    set((state) =>
      commit({
        ...state,
        messages: [...state.messages, userMessage],
        isSendingMessage: true,
        aiStatus: 'using-ai',
        aiNotice: '房间正在听。',
      }),
    );

    try {
      const latest = get();
      const exclusiveContext = buildExclusiveContext(latest.lifeFragments, latest.selfAspects, latest.sharedSymbols);
      const aiResult = await requestAiGrowth({
        config: aiConfig,
        userText: trimmed,
        child: before.child,
        existingSignals: before.growthSignals,
        isFirstAwakening: firstAwakening,
        exclusiveContext,
      });

      if (aiResult.responseKind === 'grown') {
        const signal = createSignalFromAi(aiResult, userMessage.id, trimmed.length);
        const child = firstAwakening
          ? awakenChild(latest.child, trimmed, signal)
          : absorbSignal(latest.child, signal, latest.messages.length + 1, latest.growthSignals.length + 1);
        const childReply = createAiChildReply(aiResult, signal.id);
        const aspectUpdate = upsertSelfAspect(latest.selfAspects, aiResult, userMessage.id);
        const fragment = createLifeFragmentFromAi(aiResult, trimmed, userMessage.id, { signalId: signal.id, aspectId: aspectUpdate.aspectId });
        const alphaResult = createAlphaResult({
          child,
          signal,
          title: aiResult.transformationTitle,
          visibleChange: aiResult.visibleChange,
          objectLabel: aiResult.roomObject,
          growthRecord: aiResult.growthRecord,
          privacyNote: aiResult.boundary,
          nextAction: aiResult.nextAction,
          birthCardText: aiResult.shareText,
          source: 'ai',
        });

        set((state) =>
          commit({
            ...state,
            child,
            messages: [...state.messages, childReply],
            growthSignals: [...state.growthSignals, signal],
            lifeFragments: fragment ? [...state.lifeFragments, fragment].slice(-80) : state.lifeFragments,
            selfAspects: aspectUpdate.aspects,
            sharedSymbols: deriveSharedSymbols(fragment ? [...state.lifeFragments, fragment] : state.lifeFragments, state.roomEchoes, aspectUpdate.aspects),
            latestAlphaResult: alphaResult,
            hasCompletedAwakening: true,
            activeView: firstAwakening ? 'chat' : state.activeView,
            isSendingMessage: false,
            aiStatus: 'idle',
            aiNotice: '有一点东西真正长进去了。',
          }),
        );
        return;
      }

      const echo = createRoomEchoFromAi(aiResult, userMessage.id);
      const child = updateChildByEcho(latest.child, echo);
      const childReply = createAiChildReply(aiResult);
      const aspectUpdate = upsertSelfAspect(latest.selfAspects, aiResult, userMessage.id);
      const fragment = createLifeFragmentFromAi(aiResult, trimmed, userMessage.id, { echoId: echo.id, aspectId: aspectUpdate.aspectId });
      const socialEvent = aiResult.responseKind === 'explore' ? createExploreSocialEvent(aiResult, echo.id) : undefined;

      set((state) =>
        commit({
          ...state,
          child,
          messages: [...state.messages, childReply],
          roomEchoes: [...state.roomEchoes, echo].slice(-10),
          lifeFragments: fragment ? [...state.lifeFragments, fragment].slice(-80) : state.lifeFragments,
          selfAspects: aspectUpdate.aspects,
          sharedSymbols: deriveSharedSymbols(fragment ? [...state.lifeFragments, fragment] : state.lifeFragments, [...state.roomEchoes, echo], aspectUpdate.aspects),
          socialEvents: socialEvent ? [socialEvent, ...state.socialEvents] : state.socialEvents,
          hasCompletedAwakening: true,
          activeView: firstAwakening ? 'room' : state.activeView,
          isSendingMessage: false,
          aiStatus: 'idle',
          aiNotice: echo.kind === 'explore' ? '门外出现了一点光。' : echo.kind === 'placed' ? '它把这件事放进了房间。' : '房间轻轻亮了一下。',
        }),
      );
    } catch (error) {
      set((state) =>
        commit({
          ...state,
          isSendingMessage: false,
          aiStatus: 'error',
          aiNotice: error instanceof Error ? `AI 生成失败：${error.message}` : 'AI 生成失败，请检查配置。',
        }),
      );
    }
  },
  clearAiNotice: () => set((state) => commit({ ...state, aiNotice: '' })),
  giveSocialFeedback: (eventId, feedback) =>
    set((state) =>
      commit({
        ...state,
        socialEvents: updateSocialFeedback(state.socialEvents, eventId, feedback),
      }),
    ),
  resetExperience: () => {
    clearPersistedState();
    set({ ...initialState });
  },
}));
