import { useState } from 'react';
import { useAnalysisStream } from '../hooks/useAnalysisStream';
import HexagramDisplay from './HexagramDisplay';
import Markdown from './Markdown';

type TossState = 'idle' | 'tossing' | 'settled' | 'done';

interface CoinResult {
  heads: boolean[];
  lineValue: number;
  lineName: string;
}

const POS_NAMES = ['初', '二', '三', '四', '五', '上'];
const LINE_NAMES: Record<number, string> = { 6: '老阴 ×', 7: '少阳 —', 8: '少阴 - -', 9: '老阳 ○' };
const LINE_CLASSES: Record<number, string> = { 6: 'text-yijing-red', 7: 'text-yijing-gold', 8: 'text-yijing-text-dim', 9: 'text-yijing-red' };

function tossOnce(): CoinResult {
  const heads = [Math.random() > 0.5, Math.random() > 0.5, Math.random() > 0.5];
  const backCount = heads.filter(h => !h).length;
  const lineValue = [6, 7, 8, 9][backCount];
  return { heads, lineValue, lineName: LINE_NAMES[lineValue] };
}

export default function CoinDivination() {
  const [question, setQuestion] = useState('');
  const [tossState, setTossState] = useState<TossState>('idle');
  const [tossNum, setTossNum] = useState(0);
  const [currentCoins, setCurrentCoins] = useState<boolean[]>([true, true, true]);
  const [results, setResults] = useState<CoinResult[]>([]);
  const [animating, setAnimating] = useState(false);

  const { hexagram, analysis, loading, startStream, cancel } = useAnalysisStream();

  function handleToss() {
    if (animating || tossState === 'done') return;
    setAnimating(true);
    setTossState('tossing');

    const result = tossOnce();
    let flips = 0;
    const maxFlips = 12;
    const flipInterval = setInterval(() => {
      setCurrentCoins([Math.random() > 0.5, Math.random() > 0.5, Math.random() > 0.5]);
      flips++;
      if (flips >= maxFlips) {
        clearInterval(flipInterval);
        setCurrentCoins(result.heads);
        setAnimating(false);
        setTossState('settled');

        const newResults = [...results, result];
        setResults(newResults);
        setTossNum(tossNum + 1);

        if (newResults.length >= 6) {
          setTossState('done');
          const lines = newResults.map(r => r.lineValue);
          setTimeout(() => startStream('/api/divination/coin/stream', { lines, question }), 500);
        }
      }
    }, 70);
  }

  function handleReset() {
    cancel();
    setTossState('idle'); setTossNum(0);
    setCurrentCoins([true, true, true]); setResults([]);
  }

  return (
    <div className="max-w-3xl mx-auto">
      {tossState === 'idle' && (
        <div className="text-center space-y-6 py-8">
          <div className="text-2xl text-yijing-gold font-bold tracking-wider"
               style={{ fontFamily: '"STKaiti", "KaiTi", "Noto Serif SC", serif' }}>
            金钱卦
          </div>
          <p className="text-yijing-text-dim text-sm">三枚铜钱 · 六掷成卦 · 诚心默念所问之事</p>
          <div className="flex justify-center gap-6 my-8">
            <Coin face={true} size="lg" /><Coin face={true} size="lg" /><Coin face={true} size="lg" />
          </div>
          <input type="text" value={question} onChange={(e) => setQuestion(e.target.value)}
            placeholder="默想问题，写下以凝神..."
            className="w-full max-w-md bg-yijing-panel border border-yijing-border rounded-lg px-4 py-3
                       text-yijing-text placeholder-yijing-text-dim text-center
                       focus:outline-none focus:border-yijing-gold" />
          <button onClick={handleToss}
            className="block mx-auto px-10 py-3 bg-yijing-gold/80 hover:bg-yijing-gold rounded-lg
                       text-yijing-bg font-bold text-lg tracking-wider transition-all
                       hover:scale-105 active:scale-95">
            掷 币
          </button>
        </div>
      )}

      {(tossState === 'tossing' || tossState === 'settled') && !hexagram && (
        <div className="text-center space-y-8 py-8">
          <div className="flex items-center justify-center gap-2">
            {[0, 1, 2].map(i => (
              <div key={i} className={`w-2 h-2 rounded-full transition-colors ${
                i < tossNum ? 'bg-yijing-gold' : i === tossNum && tossState === 'settled' ? 'bg-yijing-gold' : 'bg-yijing-border'
              }`} />
            ))}
            <span className="text-xs text-yijing-text-dim ml-2">第 {Math.min(tossNum + 1, 3)} 轮</span>
          </div>
          <div className="flex justify-center gap-6 my-8">
            {currentCoins.map((heads, i) => <Coin key={i} face={heads} size="lg" flipping={animating} />)}
          </div>
          {tossState === 'settled' && results.length > 0 && (
            <div className={`text-xl font-bold ${LINE_CLASSES[results[results.length - 1].lineValue]} animate-fadeIn`}>
              {results[results.length - 1].lineName}
              <span className="text-sm ml-2 text-yijing-text-dim">{POS_NAMES[results.length - 1]}爻</span>
            </div>
          )}
          <div className="flex flex-col items-center gap-1 max-w-[200px] mx-auto">
            {results.map((r, i) => (
              <div key={i} className="flex items-center gap-2 w-full">
                <span className="text-xs text-yijing-text-dim w-6">{POS_NAMES[i]}</span>
                <span className={`text-lg font-bold ${LINE_CLASSES[r.lineValue]}`}>
                  {r.lineValue === 7 || r.lineValue === 9 ? '━━━━━' : '━━━ ━━━'}
                </span>
              </div>
            ))}
          </div>
          <button onClick={handleToss} disabled={animating}
            className="px-8 py-2.5 bg-yijing-gold/80 hover:bg-yijing-gold rounded-lg
                       text-yijing-bg font-bold transition-all disabled:opacity-30
                       hover:scale-105 active:scale-95">
            {results.length < 6 ? `继续掷第 ${results.length + 1} 次` : '等一等...'}
          </button>
        </div>
      )}

      {hexagram && (
        <div className="space-y-6">
          <HexagramDisplay result={hexagram} />
          {analysis && (
            <div className="bg-yijing-panel/80 backdrop-blur rounded-xl border border-yijing-border p-6">
              <div className="text-yijing-gold font-bold mb-4 text-center">AI 解卦</div>
              <Markdown content={analysis} />
            </div>
          )}
          {loading && <div className="text-center text-yijing-text-dim text-sm animate-pulse">AI 正在解卦...</div>}
          <div className="text-center">
            <button onClick={handleReset}
              className="px-6 py-2 bg-yijing-panel border border-yijing-border rounded-lg
                         text-yijing-text hover:border-yijing-gold transition-colors text-sm">
              再起一卦
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Coin({ face, size = 'md', flipping = false }: { face: boolean; size?: 'md' | 'lg'; flipping?: boolean }) {
  const dims = size === 'lg' ? 'w-20 h-20' : 'w-16 h-16';
  return (
    <div className={`${dims} relative ${flipping ? 'animate-coinFlip' : ''}`} style={{ perspective: '600px' }}>
      <div className={`w-full h-full rounded-full flex items-center justify-center text-2xl font-bold shadow-lg transition-all duration-200 ${
        face
          ? 'bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 border-2 border-yellow-600/50 text-yellow-900'
          : 'bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 border-2 border-amber-500/30 text-amber-300'
      }`} style={{ boxShadow: face
        ? '0 4px 15px rgba(200,160,60,0.5), inset 0 1px 0 rgba(255,255,255,0.3)'
        : '0 4px 15px rgba(120,80,30,0.4), inset 0 1px 0 rgba(255,255,255,0.1)'
      }}>
        <span className="drop-shadow-sm">{face ? '乾' : '坤'}</span>
      </div>
    </div>
  );
}
