import { useState } from 'react';
import source from '../../data/evidence/aqa.json';
import { Choice, Reading, Study, StudyTable } from './Study';

const phases = [
  { value: 'takeoff', label: 'Takeoff' }, { value: 'early', label: 'Early flight' },
  { value: 'peak', label: 'Peak' }, { value: 'rot1', label: 'Rotation 1' }, { value: 'rot2', label: 'Rotation 2' },
];
const models = [
  { value: 'vitpose', label: 'ViTPose' }, { value: 'rtmpose', label: 'RTMPose' }, { value: 'nsaqa', label: 'NSAQA' },
];
const connections = ['l_shoulder:l_elbow', 'l_elbow:l_wrist', 'r_shoulder:r_elbow', 'r_elbow:r_wrist',
  'l_shoulder:r_shoulder', 'l_hip:r_hip', 'l_shoulder:l_hip', 'r_shoulder:r_hip', 'l_hip:l_knee', 'r_hip:r_knee', 'l_knee:l_ankle', 'r_knee:r_ankle'];

export default function PosePhase() {
  const [phase, setPhase] = useState('peak');
  const [model, setModel] = useState('vitpose');
  const selected = source.find(row => row.phase === phase && row.model === model)!;
  const points = new Map(selected.points.map(point => [point.joint, point]));
  const coordinates = selected.points.flatMap(point => [point.label, point.prediction]);
  const minX = Math.min(...coordinates.map(([x]) => x)) - 20;
  const maxX = Math.max(...coordinates.map(([x]) => x)) + 20;
  const minY = Math.min(...coordinates.map(([, y]) => y)) - 20;
  const maxY = Math.max(...coordinates.map(([, y]) => y)) + 20;

  return <Study title="Pose precision by flight phase" kind="Measured joint positions">
    <div className="study-toolbar">
      <Choice label="Dive phase" value={phase} options={phases} onChange={setPhase} />
      <Choice label="Pose model" value={model} options={models} onChange={setModel} />
    </div>
    <div className="study-split">
      <div>
        <svg className="study-plate" viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} role="img" aria-label="Observed hand-labeled joints in cyan; paired model predictions in peach">
          {connections.map(connection => {
            const [a, b] = connection.split(':').map(joint => points.get(joint));
            if (!a || !b) return null;
            return <line key={connection} x1={a.label[0]} y1={a.label[1]} x2={b.label[0]} y2={b.label[1]} stroke="var(--study-accent)" strokeWidth="1.5" />;
          })}
          {selected.points.map(({ joint, label, prediction }) => <g key={joint}>
            <title>{joint.replace('_', ' ')}</title>
            <line x1={label[0]} y1={label[1]} x2={prediction[0]} y2={prediction[1]} stroke="var(--study-warm)" strokeDasharray="2 1" />
            <circle cx={label[0]} cy={label[1]} r="2.6" fill="var(--study-accent)" />
            <circle cx={prediction[0]} cy={prediction[1]} r="2.2" fill="var(--study-warm)" />
          </g>)}
        </svg>
        <p className="study-copy"><span style={{color:'var(--study-accent)'}}>Cyan</span> hand label · <span style={{color:'var(--study-warm)'}}>Peach</span> model estimate · {selected.frame}</p>
        <details><summary>Read joint coordinates</summary>
          <StudyTable title="Source frame coordinates in original image pixels" header={['Joint', 'Label x, y', 'Prediction x, y']}
            rows={selected.points.map(row => [row.joint, row.label.join(', '), row.prediction.join(', ')])} />
        </details>
      </div>
      <div>
        <h3>Phase aggregate</h3>
        <dl className="study-readings">
          <Reading label="Median error">{selected.median.toFixed(2)} px</Reading>
          <Reading label="Measured joint errors">{selected.n}</Reading>
        </dl>
        <StudyTable title="Model comparison for selected phase" header={['Model', 'Median error', 'Joint errors']}
          rows={source.filter(row => row.phase === phase).map(row => [models.find(item => item.value === row.model)?.label, row.median.toFixed(2) + ' px', row.n])} />
        <p className="study-copy">One example per model and phase shows the frame with the most measured joints. Head is excluded. The summary describes all measured joints in that phase. No video, image, or imputed joint enters the display.</p>
      </div>
    </div>
    <p className="study-copy"><a href="https://github.com/donti507/physics-residual-aqa/tree/dfd867a5d24b0d89f33c710bb0b545657e814742/results">Pinned pose-error tables</a></p>
  </Study>;
}
