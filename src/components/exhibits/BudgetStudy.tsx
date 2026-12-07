import { useState } from 'react';
import { researchEvidence } from '../../data/researchEvidence';
import { Reading, Study, StudyTable } from './Study';

const methods = researchEvidence['budgetaware-hpo'].csv.trim().split('\n').slice(1).map((row, index) => {
  const [name, trials, best, mean, standardDeviation, cost] = row.split(',');
  return { name, trials: Number(trials), best: Number(best), mean: Number(mean), sd: Number(standardDeviation),
    cost: Number(cost), symbol: ['RS', 'TPE', 'HB', 'CMA'][index] };
});
const budgetMax = 0.16;

export default function BudgetStudy() {
  const [budget, setBudget] = useState(budgetMax);
  const [selected, setSelected] = useState('HB');
  const [learningRate, setLearningRate] = useState(-3);
  const [weightDecay, setWeightDecay] = useState(-4);
  const method = methods.find(entry => entry.symbol === selected)!;
  const x = (cost: number) => 56 + cost / budgetMax * 365;
  const y = (accuracy: number) => 236 - (accuracy - .4) / .55 * 210;
  const percent = (value: number) => (value * 100).toFixed(1) + '%';
  const toyLoss = .2 + .09 * (learningRate + 3.2) ** 2 + .06 * (weightDecay + 4.25) ** 2;

  return <Study title="Accuracy under a GPU budget" kind="Measured multi-worker benchmark">
    <p>Each point is a method-level mean from the source benchmark table. The budget ruler filters by observed mean GPU-hours per trial. Individual runs can cost more.</p>
    <div className="study-toolbar">
      <label className="study-slider">GPU budget · {budget.toFixed(3)} h per trial
        <input type="range" min="0.04" max={budgetMax} step="0.001" value={budget} onChange={event => setBudget(Number(event.target.value))} />
      </label>
    </div>
    <div className="study-split">
      <svg className="study-plate" viewBox="0 0 455 290" role="img" aria-label="Mean benchmark accuracy versus mean GPU-hours per trial">
        {[.4, .5, .6, .7, .8, .9].map(accuracy => <g key={accuracy}>
          <line x1="56" x2="421" y1={y(accuracy)} y2={y(accuracy)} stroke="var(--study-line)" />
          <text x="12" y={y(accuracy) + 4}>{Math.round(accuracy * 100)}%</text>
        </g>)}
        {[0, .04, .08, .12, .16].map(cost => <text key={cost} x={x(cost) - 13} y="256">{cost.toFixed(2)}</text>)}
        <text x="160" y="278">Mean GPU-hours / trial</text>
        <line x1={x(budget)} x2={x(budget)} y1="25" y2="236" stroke="var(--study-warm)" strokeDasharray="4 4" />
        {methods.map(entry => <g key={entry.name} opacity={entry.cost <= budget ? 1 : .45}>
          <circle cx={x(entry.cost)} cy={y(entry.mean)} r={entry.symbol === selected ? 8 : 5} fill={entry.symbol === selected ? 'var(--study-warm)' : 'var(--study-accent)'} />
          <text x={x(entry.cost) + 10} y={y(entry.mean) + 4}>{entry.symbol}</text>
        </g>)}
      </svg>
      <div>
        <div className="study-toolbar" role="group" aria-label="Benchmark method">
          {methods.map(entry => <button key={entry.name} type="button" aria-pressed={entry.symbol === selected} onClick={() => setSelected(entry.symbol)}>{entry.name}</button>)}
        </div>
        <h3>{method.name}</h3>
        <dl className="study-readings">
          <Reading label="Mean accuracy">{percent(method.mean)}</Reading>
          <Reading label="Mean cost">{method.cost.toFixed(3)} h</Reading>
          <Reading label="Source trials">{method.trials}</Reading>
        </dl>
        <p className="study-note">{method.cost <= budget ? 'Mean trial cost falls within the selected budget.' : 'Mean trial cost exceeds the selected budget.'}</p>
        <p className="study-copy">Descriptive standard deviation {percent(method.sd)}. Each method and setting has limited independent replication. This plot does not estimate uncertainty across repeated studies.</p>
      </div>
    </div>
    <details><summary>Read all method aggregates</summary><StudyTable title="HPO trial aggregates" header={['Method', 'Trials', 'Best accuracy', 'Mean accuracy', 'Trial SD', 'Mean GPU-hours']}
      rows={methods.map(entry => [entry.name, entry.trials, percent(entry.best), percent(entry.mean), percent(entry.sd), entry.cost.toFixed(3)])} /></details>
    <details><summary>Illustrative optimization surface</summary>
      <div className="study-split">
        <svg className="study-plate" viewBox="0 0 220 170" role="img" aria-label="Elliptical contours of a toy loss over learning rate and weight decay">
          {[13, 25, 38, 51, 65].map(radius => <ellipse key={radius} cx="106" cy="82" rx={radius} ry={radius * .76} fill="none" stroke="var(--study-line)" />)}
          <text x="54" y="157">log learning rate</text><text x="14" y="22">log weight decay</text>
          <circle cx={106 + (learningRate + 3.2) * 29} cy={82 - (weightDecay + 4.25) * 22} r="5" fill="var(--study-accent)" />
        </svg>
        <div>
          <label className="study-slider">log₁₀ learning rate · {learningRate}<input type="range" min="-5" max="-1" step=".1" value={learningRate} onChange={event => setLearningRate(Number(event.target.value))} /></label>
          <label className="study-slider">log₁₀ weight decay · {weightDecay}<input type="range" min="-6" max="-2" step=".1" value={weightDecay} onChange={event => setWeightDecay(Number(event.target.value))} /></label>
          <p>Analytic toy loss · {toyLoss.toFixed(3)}</p>
          <p className="study-copy">This schematic quadratic uses independently selected hyperparameters. It draws no measured trials or accuracy estimates.</p>
        </div>
      </div>
    </details>
    <p className="study-copy"><a href="https://github.com/donti507/BudgetAware-HPO/blob/208bdf326e0208aaf0c446cbe2fcc9fdea93bb1a/analysis_output/analysis/output_v2/table1_summary.csv">Pinned method summary</a></p>
  </Study>;
}
