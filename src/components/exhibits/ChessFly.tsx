import { useEffect, useState } from 'react';
import source from '../../data/evidence/chessfly.json';
import { Choice, Reading, Study, StudyTable, valueOptions } from './Study';

const families = Object.keys(source.families);
const wiring = new Map(source.synapses.map(entry => [entry.source + '/' + entry.target, entry.weight]));
const flies = Array.from(new Set(source.responses.map(row => row.fly)));
const ring = Array.from({ length: 36 }, (_, i) => i * Math.PI / 18);
const point = (angle: number, radius: number) => [170 + Math.sin(angle) * radius, 130 - Math.cos(angle) * radius] as const;

export default function ChessFly({ academic = false }: { academic?: boolean }) {
  const chapters = academic ? ['Weight perturbation', 'Wiring'] : ['Heading', 'Wiring', 'Weight perturbation'];
  const [chapter, setChapter] = useState(chapters[0]);
  const [heading, setHeading] = useState(40);
  const [time, setTime] = useState(0);
  const [spread, setSpread] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [fly, setFly] = useState(flies[0]);
  const [family, setFamily] = useState(families[0]);
  const samples = source.responses.filter(row => row.fly === fly);
  const scales = Array.from(new Set(samples.map(row => row.scale)));
  const means = scales.map(scale => {
    const values = samples.filter(row => row.scale === scale).map(row => row.error);
    return { scale, mean: values.reduce((sum, value) => sum + value, 0) / values.length, min: Math.min(...values), max: Math.max(...values) };
  });
  const direction = (heading + time * 4) % 360;
  const [x, y] = point(direction * Math.PI / 180, 90);

  useEffect(() => {
    if (!playing || chapter !== 'Heading') return;
    const frame = window.setInterval(() => setTime(previous => (previous + 1) % 91), 120);
    return () => window.clearInterval(frame);
  }, [playing, chapter]);

  return <Study title="ChessFly compass laboratory" kind="Circuit model and recorded evidence">
    <div className="study-toolbar" role="group" aria-label="Compass exhibit chapter">
      {chapters.map(name => <button key={name} type="button" aria-pressed={name === chapter} onClick={() => {
        setChapter(name); setPlaying(false);
      }}>{name}</button>)}
    </div>
    {chapter === 'Heading' && <div className="study-split">
      <svg className="study-plate" viewBox="0 0 340 260" role="img" aria-label={`Schematic activity bump pointing at ${direction} degrees`}>
        <circle cx="170" cy="130" r="90" fill="none" stroke="var(--study-line)" />
        <path d="M170 24V236M64 130H276" stroke="var(--study-line)" strokeDasharray="2 5" />
        <text x="177" y="24">0°</text><text x="180" y="239">180°</text>
        <line x1="170" y1="130" x2={x} y2={y} stroke="var(--study-accent)" />
        {ring.map(angle => {
          const [px, py] = point(angle, 90);
          const activity = Math.exp(spread * (Math.cos(angle - direction * Math.PI / 180) - 1));
          return <circle key={angle} cx={px} cy={py} r={2.2 + activity * 6} fill="var(--study-accent)" opacity={.28 + .72 * activity} />;
        })}
        <text x="181" y="121">{direction}°</text>
      </svg>
      <div>
        <h3>How a heading becomes an activity bump</h3>
        <p className="study-copy">An analytical illustration, not a reconstruction simulation. The peak encodes heading θ. Activity follows exp(κ[cos(φ − θ) − 1]) at each angle φ. Raise κ to narrow the bump. Playback advances the heading at four degrees per step.</p>
        <div className="study-toolbar">
          <label className="study-slider">Cue heading · {heading}°<input type="range" min="0" max="359" value={heading} onChange={event => setHeading(Number(event.target.value))} /></label>
          <label className="study-slider">Time step · {time}<input type="range" min="0" max="90" value={time} onChange={event => setTime(Number(event.target.value))} /></label>
          <label className="study-slider">Concentration κ · {spread}<input type="range" min="1" max="10" value={spread} onChange={event => setSpread(Number(event.target.value))} /></label>
        </div>
        <div className="study-toolbar">
          <button type="button" onClick={() => setPlaying(previous => !previous)}>{playing ? 'Pause' : 'Play'}</button>
          <button type="button" onClick={() => { setPlaying(false); setHeading(40); setSpread(4); setTime(0); }}>Reset</button>
        </div>
      </div>
    </div>}
    {chapter === 'Wiring' && <div className="study-split">
      {!academic && <svg className="study-plate" viewBox="0 0 340 260" role="img" aria-label={`Outgoing hemibrain family weights from ${family}; numeric values in table`}>
        {families.map((target, index) => {
          const weight = wiring.get(family + '/' + target) ?? 0;
          const [a, b] = point(index / families.length * Math.PI * 2, 88);
          return <g key={target}>
            <line x1="170" y1="130" x2={a} y2={b} stroke="var(--study-accent)" strokeWidth={weight ? Math.max(1, Math.log10(weight) * 1.5) : 0} />
            <circle cx={a} cy={b} r="5" fill="var(--study-accent)" />
            <text x={a + 9} y={b + 3}>{target}</text>
          </g>;
        })}
        <circle cx="170" cy="130" r="9" fill="var(--study-warm)" />
        <text x="179" y="122">{family}</text>
      </svg>}
      <div>
        <Choice label="Source cell family" value={family} options={valueOptions(families)} onChange={setFamily} />
        <StudyTable title="Directed aggregate hemibrain weights" header={['Target', 'Synapse weight']}
          rows={families.map(target => [target, wiring.get(family + '/' + target) ?? 0])} />
        <p className="study-copy">ChessFly hemibrain edges, summed over six selected annotated cell families. These weights are neither individual-neuron traces nor signed physiological strengths.</p>
      </div>
    </div>}
    {chapter === 'Weight perturbation' && <div className="study-split">
      <div>
        <Choice label="Reconstruction" value={fly} options={valueOptions(flies)} onChange={setFly} />
        <StudyTable title="Recorded weight perturbation results" header={['Weight multiplier', 'Mean error', 'Seed range']}
          rows={means.map(row => [row.scale.toFixed(3), row.mean.toFixed(2) + '°', row.min.toFixed(2) + '–' + row.max.toFixed(2) + '°'])} />
      </div>
      <div>
        <h3>Precision under changed weights</h3>
        <dl className="study-readings">
          <Reading label="Evaluated training seeds">{new Set(samples.map(row => row.seed)).size}</Reading>
          <Reading label="Global weight scales">{scales.length}</Reading>
        </dl>
        <p className="study-copy">Each mean pools the recorded seeds for one reconstruction and multiplier. The range is the observed minimum and maximum, not a confidence interval. The drift evidence elsewhere on the page comes from a distinct imaging analysis.</p>
      </div>
    </div>}
    <p className="study-copy"><a href="https://github.com/donti507/chessfly/tree/c33db9f6fe3d672c89af2d3ddad84c3dc15b976e/new_study">Pinned ChessFly study</a></p>
  </Study>;
}
