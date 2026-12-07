import { researchEvidence } from '../data/researchEvidence';
import { Study, StudyTable } from './exhibits/Study';

export default function ResearchEvidence({ slug }: { slug: string }) {
  if (slug !== 'chessfly' && slug !== 'fly-connectome') return null;
  const source = researchEvidence['fly-connectome'];
  const rows = source.csv.trim().split('\n').slice(1).map(row => {
    const [label, estimate, low, high] = row.split(',');
    return { label, estimate: Number(estimate), low: Number(low), high: Number(high) };
  });
  const x = (value: number) => 48 + (value + .02) / .13 * 330;
  const ticks = [-.02, 0, .025, .05, .075, .1];
  return <Study title="Darkness and the drift estimate" kind="DANDI 000289 · measured diffusion">
    <p>Compass imaging estimates the diffusion coefficient D from mean-squared displacement. The source fits 2Dt + 2σ² and bootstraps across flies.</p>
    <svg className="study-plate" viewBox="0 0 420 150" role="img" aria-label="Drift estimates and bootstrap intervals; darkness-minus-bright interval crosses zero">
      <line x1={x(0)} x2={x(0)} y1="15" y2="118" stroke="var(--study-warm)" strokeDasharray="3 3" />
      {rows.map((row, index) => <g key={row.label} transform={`translate(0,${30 + index * 36})`}>
        <line x1={x(row.low)} x2={x(row.high)} stroke="var(--study-accent)" strokeWidth="2" />
        <circle cx={x(row.estimate)} r="5" fill="var(--study-accent)" />
        <text x="8" y="4">{index + 1}</text>
      </g>)}
      {ticks.map(tick => <text x={x(tick)} y="140" key={tick} textAnchor="middle">{tick}</text>)}
    </svg>
    <StudyTable title="Diffusion coefficient estimates and 95% bootstrap intervals in rad²/s"
      header={['Condition', 'Estimate (rad²/s)', '95% bootstrap interval']}
      rows={rows.map((row, index) => [`${index + 1}. ${row.label}`, row.estimate.toFixed(4), `${row.low.toFixed(4)} to ${row.high.toFixed(4)}`])} />
    <p className="study-note">The darkness-minus-bright interval includes zero. This analysis does not establish a nonzero difference for that contrast.</p>
    <p className="study-copy"><a href="https://github.com/donti507/chessfly/blob/c33db9f6fe3d672c89af2d3ddad84c3dc15b976e/new_study/results/drift_final_numbers.csv">Pinned diffusion results</a> · <a href="https://dandiarchive.org/dandiset/000289">DANDI 000289</a></p>
  </Study>;
}
