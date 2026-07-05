import { create } from 'zustand';
import type { AppView, MvpState, SocialEvent } from './types';
import {
  absorbSignal,
  awakenChild,
  clearPersistedState,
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
  sendMessage: (content: string) => void;
  giveSocialFeedback: (eventId: string, feedback: NonNullable<SocialEvent['feedback']>) => void;
  resetExperience: () => void;
}

function commit(nextState: MvpState) {
  persistState(nextState);
  return nextState;
}

export const useMvpStore = create<MvpStore>((set) => ({
  ...loadState(),
  setView: (activeView) => set((state) => commit({ ...state, activeView })),
  sendMessage: (content) =>
    set((state) => {
      const trimmed = content.trim();
      if (!trimmed) return state;

      const userMessage = createUserMessage(trimmed);
      const signal = createGrowthSignal(trimmed, userMessage.id);
      const child = state.hasCompletedAwakening
        ? absorbSignal(state.child, signal, state.messages.length + 2, state.growthSignals.length + 1)
        : awakenChild(state.child, trimmed, signal);
      const childReply = createChildReply(trimmed, child, signal);

      return commit({
        ...state,
        child,
        messages: [...state.messages, userMessage, childReply],
        growthSignals: [...state.growthSignals, signal],
        hasCompletedAwakening: true,
        activeView: state.hasCompletedAwakening ? state.activeView : 'chat',
      });
    }),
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
