import { useState, useCallback, useRef } from 'react';
import { castDivinationStream } from '../services/api';
import type { DivinationResult } from '../types';

interface SSEContent {
  hexagram: DivinationResult | null;
  analysis: string;
  loading: boolean;
  error: string;
}

export function useSSE() {
  const [state, setState] = useState<SSEContent>({
    hexagram: null,
    analysis: '',
    loading: false,
    error: '',
  });
  const controllerRef = useRef<AbortController | null>(null);

  const startDivination = useCallback((question: string) => {
    // Reset
    setState({ hexagram: null, analysis: '', loading: true, error: '' });
    const analysisChunks: string[] = [];

    const controller = castDivinationStream(
      question,
      (data) => {
        setState(prev => ({ ...prev, hexagram: data }));
      },
      (text) => {
        analysisChunks.push(text);
        setState(prev => ({ ...prev, analysis: analysisChunks.join('') }));
      },
      () => {
        setState(prev => ({ ...prev, loading: false }));
      },
      (err) => {
        setState(prev => ({ ...prev, loading: false, error: err }));
      },
    );
    controllerRef.current = controller;
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    setState(prev => ({ ...prev, loading: false }));
  }, []);

  return { ...state, startDivination, cancel };
}
