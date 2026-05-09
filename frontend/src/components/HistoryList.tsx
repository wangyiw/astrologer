import { useState, useEffect } from 'react';
import { getHistory } from '../services/api';
import type { HistoryItem } from '../types';

interface Props {
  onSelect: (id: string) => void;
}

export default function HistoryList({ onSelect }: Props) {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    setLoading(true);
    try {
      const data = await getHistory();
      setItems(data.items);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center text-yijing-text-dim py-8">加载中...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="text-center text-yijing-text-dim py-8">
        暂无卜卦记录
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => onSelect(item.id)}
            className="bg-yijing-panel/80 backdrop-blur rounded-lg border border-yijing-border p-4
                       hover:border-yijing-gold cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{item.original_hexagram_symbol}</span>
                <div>
                  <div className="text-yijing-gold font-bold">{item.original_hexagram_name}</div>
                  <div className="text-yijing-text-dim text-xs">
                    {item.question || '未提问'} · {item.created_at?.slice(0, 10)}
                  </div>
                </div>
              </div>
              {item.changing_lines.length > 0 && (
                <span className="text-yijing-red text-xs">
                  {item.changing_lines.length} 爻变
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
