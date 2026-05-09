import { useState } from 'react';
import { useAnalysisStream } from '../hooks/useAnalysisStream';
import HexagramDisplay from './HexagramDisplay';
import Markdown from './Markdown';

export default function Divination() {
  const [question, setQuestion] = useState('');
  const { hexagram, analysis, loading, error, startStream, cancel } = useAnalysisStream();

  function handleCast() {
    startStream('/api/divination/cast/stream', { question });
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !loading) handleCast();
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Input Area */}
      <div className="mb-8">
        <div className="flex gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="默想您的问题，然后输入..."
            disabled={loading}
            className="flex-1 bg-yijing-panel border border-yijing-border rounded-lg px-4 py-3
                       text-yijing-text placeholder-yijing-text-dim
                       focus:outline-none focus:border-yijing-gold
                       disabled:opacity-50"
          />
          {loading ? (
            <button
              onClick={cancel}
              className="px-6 py-3 bg-yijing-red/80 hover:bg-yijing-red rounded-lg
                         text-white font-bold transition-colors"
            >
              停止
            </button>
          ) : (
            <button
              onClick={handleCast}
              disabled={!question.trim()}
              className="px-6 py-3 bg-yijing-gold/80 hover:bg-yijing-gold rounded-lg
                         text-yijing-bg font-bold transition-colors
                         disabled:opacity-30 disabled:cursor-not-allowed"
            >
              起卦
            </button>
          )}
        </div>
        <p className="text-yijing-text-dim text-xs mt-2 text-center">
          大衍之数五十，其用四十有九。分而为二以象两，挂一以象三，揲之以四以象四时。
        </p>
      </div>

      {loading && !hexagram && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🪵</div>
          <div className="text-yijing-gold text-lg animate-pulse">蓍草演算中...</div>
          <div className="text-yijing-text-dim text-sm mt-2">三变一爻 · 十八变成卦</div>
        </div>
      )}

      {error && (
        <div className="bg-yijing-red/10 border border-yijing-red/30 rounded-lg p-4 text-center text-yijing-red">
          {error}
        </div>
      )}

      {hexagram && (
        <div className="mb-8">
          <HexagramDisplay result={hexagram} />
        </div>
      )}

      {analysis && (
        <div className="bg-yijing-panel/80 backdrop-blur rounded-xl border border-yijing-border p-6">
          <div className="text-yijing-gold font-bold mb-4 text-center">AI 解卦</div>
          <Markdown content={analysis} />
        </div>
      )}

      {loading && analysis && (
        <div className="text-center text-yijing-text-dim text-sm mt-2 animate-pulse">
          正在生成分析...
        </div>
      )}
    </div>
  );
}
