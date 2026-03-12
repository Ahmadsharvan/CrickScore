import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    showConfetti: false,
    showBoundaryAnim: false,
    showWicketAnim: false,
    showSixAnim: false,
    commentaryVoiceEnabled: false,
    showUmpireModal: false,
    activeTab: 'scorecard',
    isFullscreen: false
  },
  reducers: {
    triggerConfetti: (state) => { state.showConfetti = true; },
    clearConfetti: (state) => { state.showConfetti = false; },
    triggerBoundary: (state) => { state.showBoundaryAnim = true; },
    clearBoundary: (state) => { state.showBoundaryAnim = false; },
    triggerWicket: (state) => { state.showWicketAnim = true; },
    clearWicket: (state) => { state.showWicketAnim = false; },
    triggerSix: (state) => { state.showSixAnim = true; },
    clearSix: (state) => { state.showSixAnim = false; },
    toggleVoice: (state) => { state.commentaryVoiceEnabled = !state.commentaryVoiceEnabled; },
    setCommentaryVoice: (state, action) => { state.commentaryVoiceEnabled = action.payload; },
    setActiveTab: (state, action) => { state.activeTab = action.payload; },
    showUmpire: (state) => { state.showUmpireModal = true; },
    hideUmpire: (state) => { state.showUmpireModal = false; }
  }
});

export const {
  triggerConfetti, clearConfetti,
  triggerBoundary, clearBoundary,
  triggerWicket, clearWicket,
  triggerSix, clearSix,
  toggleVoice, setCommentaryVoice,
  setActiveTab, showUmpire, hideUmpire
} = uiSlice.actions;
export default uiSlice.reducer;
