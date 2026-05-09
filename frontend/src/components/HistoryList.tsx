import { useState, useEffect } from 'react';
import { getHistory, getDivinationDetail, deleteDivination, clearHistory } from '../services/api';
import Markdown from './Markdown';
import type { HistoryItem, HistoryDetail } from '../types';

const POS_NAMES = ['初', '二', '三', '四', '五', '上'];
const LINE_SYMBOLS: Record<number, { label: string; cls: string }> = {
  6: { label: '老阴 ×', cls: 'text-yijing-red' },
  7: { label: '少阳 —', cls: 'text-yijing-gold' },
  8: { label: '少阴 - -', cls: 'text-yijing-text-dim' },
  9: { label: '老阳 ○', cls: 'text-yijing-red' },
};

export default function HistoryList() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<HistoryDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => { loadHistory(); }, []);

  async function loadHistory() {
    setLoading(true);
    try {
      const data = await getHistory();
      setItems(data.items);
    } catch { setItems([]); }
    finally { setLoading(false); }
  }

  async function viewDetail(id: string) {
    setDetailLoading(true);
    setDetail(null);
    try {
      const data = await getDivinationDetail(id);
      setDetail(data);
    } catch { alert('加载失败'); }
    finally { setDetailLoading(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm('确定删除这条记录吗？')) return;
    try {
      await deleteDivination(id);
      setDetail(null);
      loadHistory();
    } catch { alert('删除失败'); }
  }

  async function handleClearAll() {
    if (!confirm('确定清除所有历史记录吗？此操作不可恢复。')) return;
    try {
      await clearHistory();
      setDetail(null);
      setItems([]);
    } catch { alert('清除失败'); }
  }

  // Detail view
  if (detail) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          onClick={() => setDetail(null)}
          className="text-yijing-text-dim hover:text-yijing-gold text-sm transition-colors"
        >
          ← 返回列表
        </button>

        <div className="bg-yijing-panel/80 backdrop-blur rounded-xl border border-yijing-border p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-3xl mr-3">{detail.original_hexagram_symbol}</span>
              <span className="text-yijing-gold text-lg font-bold">{detail.original_hexagram_name}</span>
              {detail.changed_hexagram_id && (
                <span className="text-yijing-accent ml-2">
                  → {detail.changed_hexagram_symbol} {detail.changed_hexagram_name}
                </span>
              )}
            </div>
            <span className="text-yijing-text-dim text-xs">{detail.created_at?.slice(0, 19).replace('T', ' ')}</span>
          </div>

          <p className="text-yijing-text-dim text-sm mb-4">问：{detail.question || '未提问'}</p>

          {/* Lines */}
          <div className="bg-yijing-bg/50 rounded-lg p-4 mb-4">
            <div className="text-xs text-yijing-text-dim mb-2">六爻（从下往上）</div>
            <div className="flex flex-col gap-1">
              {detail.lines.map((v, i) => {
                const s = LINE_SYMBOLS[v];
                const isChanging = detail.changing_lines.includes(i);
                return (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs text-yijing-text-dim w-6">{POS_NAMES[i]}</span>
                    <span className={`text-lg font-bold ${s.cls}`}>
                      {v === 7 || v === 9 ? '━━━━━' : '━━━ ━━━'}
                    </span>
                    <span className={`text-xs ${isChanging ? 'text-yijing-red' : 'text-yijing-text-dim'}`}>
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gua Ci */}
          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
            <div className="bg-yijing-bg/50 rounded-lg p-3">
              <div className="text-yijing-gold text-xs mb-1">本卦卦辞</div>
              <div className="text-yijing-text">{detail.original_hexagram_guaci}</div>
            </div>
            {detail.changed_hexagram_guaci && (
              <div className="bg-yijing-bg/50 rounded-lg p-3">
                <div className="text-yijing-accent text-xs mb-1">变卦卦辞</div>
                <div className="text-yijing-text">{detail.changed_hexagram_guaci}</div>
              </div>
            )}
          </div>

          {/* AI Analysis */}
          {detail.ai_analysis && (
            <div className="bg-yijing-bg/30 rounded-lg p-4">
              <div className="text-yijing-gold text-xs mb-3">AI 解卦</div>
              <Markdown content={detail.ai_analysis} />
            </div>
          )}
        </div>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => handleDelete(detail.id)}
            className="px-4 py-2 text-xs text-yijing-red/70 hover:text-yijing-red border border-yijing-red/20 hover:border-yijing-red/50 rounded-lg transition-colors"
          >
            删除此记录
          </button>
        </div>
      </div>
    );
  }

  // Detail loading
  if (detailLoading) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12 text-yijing-text-dim animate-pulse">
        加载卦象详情...
      </div>
    );
  }

  // List view
  return (
    <div className="max-w-2xl mx-auto">
      {loading ? (
        <div className="text-center text-yijing-text-dim py-8">加载中...</div>
      ) : items.length === 0 ? (
        <div className="text-center text-yijing-text-dim py-8">暂无卜卦记录</div>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <span className="text-yijing-text-dim text-xs">共 {items.length} 条记录</span>
            <button
              onClick={handleClearAll}
              className="text-xs text-yijing-red/50 hover:text-yijing-red transition-colors"
            >
              清除全部
            </button>
          </div>
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => viewDetail(item.id)}
                className="bg-yijing-panel/80 backdrop-blur rounded-lg border border-yijing-border p-4
                           hover:border-yijing-gold cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3 justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl group-hover:scale-110 transition-transform">
                      {item.original_hexagram_symbol}
                    </span>
                    <div>
                      <div className="text-yijing-gold font-bold">{item.original_hexagram_name}</div>
                      <div className="text-yijing-text-dim text-xs">
                        {item.question || '未提问'} · {item.created_at?.slice(0, 10)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {item.changing_lines.length > 0 && (
                      <span className="text-yijing-red text-xs">{item.changing_lines.length} 爻变</span>
                    )}
                    <span className="text-yijing-text-dim/0 group-hover:text-yijing-text-dim/40 text-xs transition-colors">
                      查看 →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
