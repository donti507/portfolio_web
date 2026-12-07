import { useState } from 'react';
import source from '../../data/evidence/reconstructions.json';
import { Choice, Reading, Study, StudyTable } from './Study';

const pairs = Array.from(new Set([...source.refits, ...source.differences].map(entry => entry.pair)));
const versions = new Map(source.versions.map(row => [row.id, row]));
function comparison(pair: string) {
  const [a, b] = pair.split('__');
  return [versions.get(a)!, versions.get(b)!] as const;
}

export default function ConnectomeComparison() {
  const [pair, setPair] = useState(pairs[0]);
  const [from, to] = comparison(pair);
  const refit = source.refits.find(row => row.pair === pair);
  const reverse = [to.id, from.id].join('__');
  const diff = source.differences.find(row => row.pair === pair || row.pair === reverse);
  const reversed = diff?.pair === reverse;
  const counts = diff ? [
    ['Added edges', (reversed ? diff.counts.removed : diff.counts.added) ?? 0],
    ['Removed edges', (reversed ? diff.counts.added : diff.counts.removed) ?? 0],
    ['Shared edges with changed weight', diff.counts.changed ?? 0],
  ] as const : [];
  const max = Math.max(...counts.map(([, count]) => count), 1);

  return <Study title="Reconstruction comparison" kind="Published wiring and model snapshot">
    <p>The portfolio atlas shows FlyWire anatomy. This comparison aligns wiring and model outputs from the source app. Alternate reconstructions are presented as numerical comparisons.</p>
    <Choice label="Source → target reconstruction" value={pair} onChange={setPair}
      options={pairs.map(value => {
        const [start, end] = comparison(value);
        return { value, label: start.name + ' → ' + end.name };
      })} />
    <p className="study-note">{from.fly === to.fly ? 'Same fly. The reconstruction or processing choice changes.' : 'Different animals. This comparison can include biological and reconstruction differences.'}</p>
    <div className="study-split">
      <div>
        <h3>Wiring changes</h3>
        {counts.length ? <>
          <svg className="study-plate" viewBox="0 0 420 146" role="img" aria-label="Edge counts by change type">
            {counts.map(([label, count], index) => <g key={label} transform={`translate(12,${18 + index * 42})`}>
              <text y="8">{label} · {count}</text>
              <rect y="16" width={394 * count / max} height="8" fill={index === 1 ? 'var(--study-warm)' : 'var(--study-accent)'} />
            </g>)}
          </svg>
          <StudyTable title="Wiring change counts" header={['Change', 'Directed edges']} rows={counts.map(row => [...row])} />
        </> : <p className="study-copy">The source app does not publish an aligned edge diff for this pair.</p>}
      </div>
      <div>
        <h3>Model transfer and refit</h3>
        {refit ? <>
          <dl className="study-readings">
            <Reading label="Zero-shot heading error">{refit.zeroShot.toFixed(2)}°</Reading>
            <Reading label="After cell-type refit">{refit.refit.toFixed(2)}°</Reading>
          </dl>
          <p className="study-copy">Stage 4d point estimates from seed 0. No uncertainty interval is supplied for this pair. A cell-type refit changes model parameters while keeping target wiring fixed.</p>
        </> : <p className="study-copy">The source app does not include a refit result for this direction.</p>}
      </div>
    </div>
    <p className="study-copy"><a href="https://github.com/donti507/connectometwin/tree/2e6ddbfeedad17c5faa0ff6b3293badbf8152748/connectometwin/web/data">Pinned ConnectomeTwin data</a></p>
  </Study>;
}
