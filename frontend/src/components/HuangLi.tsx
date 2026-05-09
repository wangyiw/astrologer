import { useState, useEffect } from 'react';
import { getHuangLiToday, getHuangLi } from '../services/api';
import type { HuangLiData } from '../types';

function getLocalDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function HuangLi() {
  const today = getLocalDate();
  const [date, setDate] = useState(today);
  const [data, setData] = useState<HuangLiData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHuangLi(today);
  }, []);

  async function loadHuangLi(d: string) {
    setLoading(true);
    try {
      const result = d === today ? await getHuangLiToday() : await getHuangLi(d);
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const d = e.target.value;
    setDate(d);
    loadHuangLi(d);
  }

  const elementColors: Record<string, { bg: string; text: string; border: string }> = {
    "木": { bg: "bg-emerald-900/20", text: "text-emerald-400", border: "border-emerald-800/30" },
    "火": { bg: "bg-red-900/20", text: "text-red-400", border: "border-red-800/30" },
    "土": { bg: "bg-amber-900/20", text: "text-amber-400", border: "border-amber-800/30" },
    "金": { bg: "bg-yellow-900/20", text: "text-yellow-400", border: "border-yellow-800/30" },
    "水": { bg: "bg-blue-900/20", text: "text-blue-400", border: "border-blue-800/30" },
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Date Picker */}
      <div className="mb-6 flex items-center gap-4 justify-center">
        <label className="text-yijing-text text-sm">选择日期：</label>
        <input
          type="date"
          value={date}
          onChange={handleDateChange}
          className="bg-yijing-panel border border-yijing-border rounded px-4 py-2 text-yijing-text
                     focus:outline-none focus:border-yijing-gold"
        />
        <button
          onClick={() => { setDate(today); loadHuangLi(today); }}
          className="px-4 py-2 bg-yijing-panel border border-yijing-border rounded text-yijing-text
                     hover:border-yijing-gold transition-colors text-sm"
        >
          今天
        </button>
      </div>

      {loading && (
        <div className="text-center text-yijing-text-dim py-12">加载中...</div>
      )}

      {data && !loading && (
        <div className="bg-yijing-panel/80 backdrop-blur rounded-xl border border-yijing-border p-6 space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="text-2xl text-yijing-gold font-bold mb-1">
              {data.lunar_year}年 {data.lunar_month}月{data.lunar_day}
            </div>
            <div className="text-yijing-text-dim text-sm">
              公历 {data.solar_date} · 星期{data.week_day}
            </div>
          </div>

          {/* GanZhi + Zodiac */}
          <div className="grid grid-cols-4 gap-3 text-center">
            {[
              ["年柱", `${data.ganzhi_year}年`],
              ["月柱", `${data.ganzhi_month}月`],
              ["日柱", `${data.ganzhi_day}日`],
              ["生肖", data.zodiac],
            ].map(([label, val], i) => (
              <div key={i} className="bg-yijing-bg/50 rounded-lg p-3">
                <div className="text-xs text-yijing-text-dim mb-1">{label}</div>
                <div className="text-yijing-gold text-sm font-bold">{val}</div>
              </div>
            ))}
          </div>

          {/* Clash + Solar Term */}
          {(data.chong || data.solar_term) && (
            <div className="flex gap-3 justify-center text-xs">
              {data.chong &&
                <span className="bg-yijing-bg/50 px-3 py-1 rounded-full text-yijing-text-dim">
                  {data.chong}
                </span>}
              {data.solar_term &&
                <span className="bg-yijing-accent/10 px-3 py-1 rounded-full text-yijing-accent">
                  {data.solar_term}
                </span>}
            </div>
          )}

          {data.is_future ? (
            /* Future date: show mystery */
            <div className="rounded-xl p-8 text-center border border-yijing-border bg-yijing-bg/30">
              <div className="text-6xl mb-4 opacity-40">🔮</div>
              <p className="text-yijing-gold text-xl font-bold tracking-[0.3em] mb-2"
                 style={{ fontFamily: '"STKaiti", "KaiTi", "Noto Serif SC", serif' }}>
                天机不可泄漏
              </p>
              <p className="text-yijing-text-dim text-sm">
                未来之事，冥冥中自有定数。待到那日，再回来探寻天意。
              </p>
            </div>
          ) : (
            <>
              {/* Dressing Advice */}
              <div className={`rounded-xl p-5 border ${elementColors[data.dressing!.day_element]?.border || 'border-yijing-border'} ${elementColors[data.dressing!.day_element]?.bg || 'bg-yijing-bg/50'}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">👘</span>
                  <h3 className="text-yijing-gold font-bold text-sm tracking-wider">今日穿搭建议</h3>
                </div>
                <p className="text-yijing-text text-sm leading-relaxed mb-4">
                  {data.dressing!.summary}
                </p>
                <div className="flex flex-wrap gap-2">
                  {data.dressing!.color_palette.map((color, i) => (
                    <span key={i}
                      className={`px-3 py-1 rounded-full text-xs font-bold ${elementColors[data.dressing!.day_element]?.text || 'text-yijing-gold'} ${elementColors[data.dressing!.day_element]?.bg || 'bg-yijing-bg/50'} border ${elementColors[data.dressing!.day_element]?.border || 'border-yijing-border'}`}
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              {/* Practical Tips */}
              <div className="bg-yijing-bg/50 rounded-xl p-5 border border-yijing-border">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">💡</span>
                  <h3 className="text-yijing-gold font-bold text-sm tracking-wider">实用小贴士</h3>
                </div>
                <ul className="space-y-2.5">
                  {data.tips.map((tip, i) => (
                    <li key={i} className="flex gap-2 text-sm text-yijing-text">
                      <span className="text-yijing-gold mt-0.5 shrink-0">✦</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
