import type { DivinationResult, ChangingLineDetail } from '../types';

interface Props {
  result: DivinationResult;
}

function LineSymbol({ value, isChanging }: { value: number; isChanging: boolean }) {
  const isYang = value === 7 || value === 9;
  const color = isChanging ? 'text-yijing-red' : 'text-yijing-gold';

  if (isYang) {
    return <span className={`text-2xl font-bold ${color}`}>━━━━━</span>;
  }
  return (
    <span className={`text-2xl inline-flex gap-2 ${color}`}>
      <span>━━━</span><span>━━━</span>
    </span>
  );
}

function LineDetail({ detail }: { detail: ChangingLineDetail }) {
  return (
    <div className="text-xs text-yijing-text-dim mt-1">
      <span className="text-yijing-gold font-bold">{detail.position_name}爻</span>
      <span className="mx-1">({detail.yin_yang})</span>
      <span>{detail.yaoci}</span>
    </div>
  );
}

export default function HexagramDisplay({ result }: Props) {
  const changingSet = new Set(result.changing_lines);

  return (
    <div className="flex gap-8 justify-center items-start flex-wrap">
      {/* Original Hexagram */}
      <div className="bg-yijing-panel/80 backdrop-blur rounded-lg p-6 border border-yijing-border min-w-[180px]">
        <div className="text-center mb-4">
          <div className="text-4xl mb-2">{result.original_hexagram_symbol}</div>
          <div className="text-yijing-gold text-lg font-bold">{result.original_hexagram_name}</div>
          <div className="text-yijing-text-dim text-xs mt-1">本卦</div>
        </div>
        <div className="flex flex-col items-center gap-1">
          {result.lines.map((_val, i) => {
            const pos = 5 - i; // display top to bottom
            const posName = ['上', '五', '四', '三', '二', '初'][i];
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs text-yijing-text-dim w-4">{posName}</span>
                <LineSymbol value={result.lines[pos]} isChanging={changingSet.has(pos)} />
              </div>
            );
          })}
        </div>
        <p className="text-yijing-text text-sm mt-4 text-center leading-relaxed">
          {result.original_hexagram_guaci}
        </p>
      </div>

      {/* Changing Lines Detail */}
      {result.changing_lines_detail.length > 0 && (
        <div className="bg-yijing-panel/80 backdrop-blur rounded-lg p-6 border border-yijing-border min-w-[200px] max-w-[280px]">
          <div className="text-yijing-gold text-center font-bold mb-3">变爻详情</div>
          <div className="text-xs text-yijing-text-dim mb-2 text-center">
            {result.interpretation_rule}
          </div>
          {result.changing_lines_detail.map((d, i) => (
            <LineDetail key={i} detail={d} />
          ))}
        </div>
      )}

      {/* Changed Hexagram */}
      {result.changed_hexagram_id && (
        <div className="bg-yijing-panel/80 backdrop-blur rounded-lg p-6 border border-yijing-border min-w-[180px]">
          <div className="text-center mb-4">
            <div className="text-4xl mb-2">{result.changed_hexagram_symbol}</div>
            <div className="text-yijing-accent text-lg font-bold">{result.changed_hexagram_name}</div>
            <div className="text-yijing-text-dim text-xs mt-1">变卦（之卦）</div>
          </div>
          <div className="flex flex-col items-center gap-1">
            {result.lines.map((_val, i) => {
              const pos = 5 - i;
              const posName = ['上', '五', '四', '三', '二', '初'][i];
              const changed = changingSet.has(pos);
              const displayValue = changed ? (result.lines[pos] === 6 ? 7 : 8) : result.lines[pos];
              return (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs text-yijing-text-dim w-4">{posName}</span>
                  <LineSymbol value={displayValue} isChanging={false} />
                  {changed && <span className="text-yijing-red text-xs">←</span>}
                </div>
              );
            })}
          </div>
          <p className="text-yijing-text text-sm mt-4 text-center leading-relaxed">
            {result.changed_hexagram_guaci}
          </p>
        </div>
      )}
    </div>
  );
}
