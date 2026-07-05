import { create } from 'zustand';
import { createAlphaResult, createSignalFromAi, inferObjectLabel } from './alphaLogic';
import { isAiConfigReady, loadAiConfig } from './aiConfig';
import { requestAiGrowth } from './aiClient';
import type { AppView, MvpState, SocialEvent } from './types';
import {
  absorbSignal,
  awakenChild,
  clearPersistedState,
  createAiChildReply,
  createChildReply,
  createGrowthSignal,
  createUserMessage,
  initialState,
  loadState,
  persistState,
  updateSocialFeedback,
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
    const userMessage = createUserMessage(trimmed);
    const firstAwakening = !before.hasCompletedAwakening;
    const aiConfig = loadAiConfig();

    set((state) =>
      commit({
        ...state,
        messages: [...state.messages, userMessage],
        isSendingMessage: true,
        aiStatus: isAiConfigReady(aiConfig) ? 'using-ai' : 'fallback',
        aiNotice: isAiConfigReady(aiConfig) ? '正在用 AI 生成它的回应。' : '当前使用本地体验模式。',
      }),
    );

    try {
      if (isAiConfigReady(aiConfig)) {
        const latest = get();
        const aiResult = await requestAiGrowth({
          config: aiConfig,
          userText: trimmed,
          child: before.child,
          existingSignals: before.growthSignals,
          isFirstAwakening: firstAwakening,
        });
        const signal = createSignalFromAi(aiResult, userMessage.id, trimmed.length);
        const child = firstAwakening
          ? awakenChild(latest.child, trimmed, signal)
          : absorbSignal(latest.child, signal, latest.messages.length + 1, latest.growthSignals.length + 1);
        const childReply = createAiChildReply(aiResult, signal.id);
        const alphaResult = createAlphaResult({
          child,
          signal,
          objectLabel: aiResult.object,
          birthCardText: aiResult.birthCardText,
          source: 'ai',
        });

        set((state) =>
          commit({
            ...state,
            child,
            messages: [...state.messages, childReply],
            growthSignals: [...state.growthSignals, signal],
            latestAlphaResult: alphaResult,
            hasCompletedAwakening: true,
            activeView: firstAwakening ? 'chat' : state.activeView,
            isSendingMessage: false,
            aiStatus: 'idle',
            aiNotice: 'AI 已生成回应。',
          }),
        );
        return;
      }
    } catch (error) {
      set((state) =>
        commit({
          ...state,
          aiStatus: 'fallback',
          aiNotice: error instanceof Error ? `${error.message}，已切换本地体验模式。` : 'AI 暂不可用，已切换本地体验模式。',
        }),
      );
    }

    const latest = get();
    const signal = createGrowthSignal(trimmed, userMessage.id);
    const child = firstAwakening
      ? awakenChild(latest.child, trimmed, signal)
      : absorbSignal(latest.child, signal, latest.messages.length + 1, latest.growthSignals.length + 1);
    const childReply = createChildReply(trimmed, child, signal);
    const alphaResult = createAlphaResult({
      child,
      signal,
      objectLabel: inferObjectLabel(signal.label),
      source: 'local',
    });

    set((state) =>
      commit({
        ...state,
        child,
        messages: [...state.messages, childReply],
        growthSignals: [...state.growthSignals, signal],
        latestAlphaResult: alphaResult,
        hasCompletedAwakening: true,
        activeView: firstAwakening ? 'chat' : state.activeView,
        isSendingMessage: false,
        aiStatus: 'fallback',
        aiNotice: '已使用本地体验模式生成回应。',
      }),
    );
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
