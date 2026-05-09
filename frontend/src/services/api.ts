const BASE = '/api';

function getToken(): string {
  return localStorage.getItem('token') || '';
}

async function req<T>(url: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${url}`, {
    headers,
    ...options,
  });
  const json = await res.json();
  if (json.code !== 0) {
    throw new Error(json.message || 'request failed');
  }
  return json.data;
}

import type { DivinationResult, HuangLiData, HistoryResponse, HistoryDetail } from '../types';

export async function castDivination(question: string): Promise<DivinationResult> {
  return req<DivinationResult>('/divination/cast', {
    method: 'POST',
    body: JSON.stringify({ question }),
  });
}

export function castDivinationStream(
  question: string,
  onHexagram: (data: DivinationResult) => void,
  onContent: (text: string) => void,
  onDone: () => void,
  onError: (err: string) => void,
): AbortController {
  const controller = new AbortController();

  (async () => {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = getToken();
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${BASE}/divination/cast/stream`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ question }),
        signal: controller.signal,
      });

      const reader = res.body?.getReader();
      if (!reader) return;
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
                onHexagram(event.data);
              } else if (event.type === 'content') {
                onContent(event.content);
              } else if (event.type === 'error') {
                onError(event.content);
              } else if (event.type === 'done') {
                onDone();
              }
            } catch { /* skip parse errors */ }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        onError(err.message || 'stream error');
      }
    }
  })();

  return controller;
}

export async function getHuangLiToday(): Promise<HuangLiData> {
  return req<HuangLiData>('/huangli/today');
}

export async function getHuangLi(date: string): Promise<HuangLiData> {
  return req<HuangLiData>(`/huangli?date=${date}`);
}

export async function getHistory(page = 1): Promise<HistoryResponse> {
  return req<HistoryResponse>(`/divination/history?page=${page}&page_size=50`);
}

export async function getDivinationDetail(id: string): Promise<HistoryDetail> {
  return req<HistoryDetail>(`/divination/${id}`);
}

export async function deleteDivination(id: string): Promise<void> {
  await req(`/divination/${id}`, { method: 'DELETE' });
}

export async function clearHistory(): Promise<{ deleted: number }> {
  return req(`/divination/history/clear`, { method: 'DELETE' });
}
