import type { DivinationResult } from '../types';

type Listener = () => void;

interface AnalysisState {
  hexagram: DivinationResult | null;
  analysis: string;
  loading: boolean;
  error: string;
}

let state: AnalysisState = { hexagram: null, analysis: '', loading: false, error: '' };
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach(fn => fn());
}

export function getAnalysisState(): AnalysisState {
  return state;
}

export function subscribeAnalysis(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetAnalysis() {
  state = { hexagram: null, analysis: '', loading: false, error: '' };
  notify();
}

export function setAnalysisLoading(loading: boolean) {
  state = { ...state, loading };
  notify();
}

export function setAnalysisHexagram(hexagram: DivinationResult) {
  state = { ...state, hexagram, analysis: '', error: '' };
  notify();
}

export function appendAnalysisContent(text: string) {
  state = { ...state, analysis: state.analysis + text };
  notify();
}

export function setAnalysisError(error: string) {
  state = { ...state, error, loading: false };
  notify();
}

export function setAnalysisDone() {
  state = { ...state, loading: false };
  notify();
}
