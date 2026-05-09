import { useEffect, useState, useRef, useCallback } from 'react';
import {
  getAnalysisState,
  subscribeAnalysis,
  resetAnalysis,
  setAnalysisLoading,
  setAnalysisHexagram,
  appendAnalysisContent,
  setAnalysisError,
  setAnalysisDone,
} from '../stores/analysisStore';
import type { DivinationResult } from '../types';

function getToken(): string {
  return localStorage.getItem('token') || '';
}

export function useAnalysisStream() {
  const [state, setState] = useState(getAnalysisState);
  const controllerRef = useRef<AbortController | null>(null);
  const runningRef = useRef(false);

  useEffect(() => {
    const unsub = subscribeAnalysis(() => setState(getAnalysisState()));
    return unsub;
  }, []);

  const startStream = useCallback(async (
    endpoint: string,
    body: Record<string, unknown>,
  ) => {
    if (runningRef.current) return;
    runningRef.current = true;
    resetAnalysis();
    setAnalysisLoading(true);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const token = getToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const reader = res.body?.getReader();
      if (!reader) { setAnalysisDone(); runningRef.current = false; return; }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6));
              if (event.type === 'hexagram') {
                setAnalysisHexagram(event.data as DivinationResult);
              } else if (event.type === 'content') {
                appendAnalysisContent(event.content);
              } else if (event.type === 'error') {
                setAnalysisError(event.content);
              } else if (event.type === 'done') {
                setAnalysisDone();
              }
            } catch { /* skip */ }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setAnalysisError(err.message || '网络错误');
      }
    } finally {
      runningRef.current = false;
    }
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    resetAnalysis();
    runningRef.current = false;
  }, []);

  return { ...state, startStream, cancel };
}
