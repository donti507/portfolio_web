import { useState, type ComponentType } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, CircleCheck, CircleX } from 'lucide-react';
import { Choice, Reading, Study, valueOptions } from './Study';
import './methods.css';

function Source({ repository, commit, file, children }: {
  repository: string;
  commit: string;
  file: string;
  children: string;
}) {
  const url = `https://github.com/donti507/${repository}/blob/${commit}/${file}`;
  return <p className="methods-source"><a href={url}>{children} <ArrowUpRight size={14} aria-hidden="true" /></a></p>;
}

const contractCases = [
  { title: 'Calendar mismatch', evidence: 'An explicit payment date falls one day after the configured schedule and matches neither leg.', rule: 'V4 · Calendar', verdict: 'Hard flag', consequence: 'The date discrepancy needs a human decision. The verifier preserves the proposed value and its evidence.' },
  { title: 'Missing required field', evidence: 'The extractor supplied a currency but omitted a required day-count convention.', rule: 'V1 · Schema', verdict: 'Hard flag', consequence: 'A human checks whether the missing term appears elsewhere in the confirmation.' },
  { title: 'Unusual convention', evidence: 'The stated day-count is valid but differs from the convention normally used for this contract.', rule: 'V7 · Convention prior', verdict: 'Soft flag', consequence: 'The unusual value remains visible to the calibrated review selector. A convention alone cannot establish that the source is wrong.' },
];

function Verification() {
  const [selected, setSelected] = useState(0);
  const example = contractCases[selected];
  return <Study title="Trace a verification flag" kind="Synthetic contract examples">
    <div className="methods-verification">
      <fieldset className="methods-picks">
        <legend>Contract case</legend>
        {contractCases.map((item, index) => <button key={item.title} type="button" aria-pressed={selected === index}
          onClick={() => setSelected(index)}>{item.title}<ArrowRight size={15} aria-hidden="true" /></button>)}
      </fieldset>
      <dl className="methods-trace" aria-live="polite">
        <Reading label="Extracted evidence">{example.evidence}</Reading>
        <Reading label={example.rule}><strong>{example.verdict}</strong></Reading>
        <Reading label="Review decision">{example.consequence}</Reading>
      </dl>
    </div>
    <p>These hand-authored cases illustrate rule behavior. The study has yet to report extraction results.</p>
    <Source repository="Trust-but-Verify" commit="d00e4600d592d93c01291bf07c0c690243ee31ca" file="docs/verifier_rules.md">Verification rules and decision thresholds</Source>
  </Study>;
}

const windows = [
  { title: 'MRI and amyloid PET', from: -180, to: 180, detail: 'Each record must fall within 180 days of the tau PET index. The MRI and amyloid PET records must also be within 180 days of each other.' },
  { title: 'Cognition and diagnosis', from: -180, to: 180, detail: 'Baseline cognition and diagnosis records must fall within 180 days of the tau PET index.' },
  { title: 'Plasma p-tau217', from: -365, to: 365, detail: 'Plasma p-tau217 is eligible within 365 days before or after the tau PET index.' },
  { title: 'Longitudinal follow-up', from: 0, to: 1826, detail: 'The protocol censors longitudinal follow-up at 1,826 days after the index.' },
];

function BrainAge() {
  const [selected, setSelected] = useState(0);
  const current = windows[selected];
  const plotStart = -365;
  const plotEnd = 1826;
  const pos = (day: number) => 100 * (day - plotStart) / (plotEnd - plotStart);
  return <Study title="Place records on the cohort timeline" kind="ADNI protocol · eligibility rules">
    <div className="methods-timeline">
      <div className="methods-time-axis" aria-hidden="true">
        <span>−365 d</span><strong style={{ left: `${pos(0)}%` }}>Index</strong><span>+1,826 d</span>
      </div>
      {windows.map((row, index) => <button key={row.title} type="button" className="methods-time-row" aria-pressed={selected === index}
        onClick={() => setSelected(index)}>
        <span>{row.title}</span>
        <span className="methods-time-track" aria-hidden="true">
          <span className="methods-time-anchor" style={{ left: `${pos(0)}%` }} />
          <span className="methods-time-range" style={{ left: `${pos(row.from)}%`, width: `${pos(row.to) - pos(row.from)}%` }} />
        </span>
      </button>)}
    </div>
    <p aria-live="polite"><strong>{current.title}. </strong>{current.detail}</p>
    <p>The timeline describes protocol windows relative to the earliest qualifying tau PET scan. It contains no participant records or study results.</p>
    <Source repository="adni-brainage-residual-prereg" commit="bb106d1be5ff9f4a754200063c48d789a88da878" file="thresholds.yaml">Versioned eligibility thresholds</Source>
  </Study>;
}

const actionStages = [
  { title: 'Identify the action', text: 'Resolve a request against the workspace, its calendar and the visitor’s configured time zone.' },
  { title: 'Check the session', text: 'The server accepts the assistant request only with an authenticated Supabase session.' },
  { title: 'Apply row permissions', text: 'Database policies constrain reads and writes to permitted rows for the signed-in user.' },
  { title: 'Report the result', text: 'The action card states whether the requested update succeeded and gives the reason.' },
];

function Planner() {
  const [allowed, setAllowed] = useState(true);
  return <Study title="Inspect a planner action" kind="ZEN_OS · illustrative audit trace">
    <div className="methods-action">
      <div>
        <blockquote>“Move my thesis meeting to 4 p.m.”</blockquote>
        <Choice label="Example session" value={allowed ? 'Active' : 'Expired'} options={valueOptions(['Active', 'Expired'])}
          onChange={value => setAllowed(value === 'Active')} />
        <p aria-live="polite" className="methods-action-result">
          {allowed ? <CircleCheck size={18} aria-hidden="true" /> : <CircleX size={18} aria-hidden="true" />}
          {allowed ? 'Illustrative outcome: meeting updated.' : 'Illustrative outcome: sign-in required. No update.'}
        </p>
      </div>
      <ol className="methods-audit">
        {actionStages.map((stage, index) => <li key={stage.title} data-state={!allowed && index === 1 ? 'blocked' : !allowed && index > 1 ? 'skipped' : 'reached'}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <div><strong>{stage.title}</strong><p>{stage.text}</p></div>
        </li>)}
      </ol>
    </div>
    <p>This walkthrough uses a sample request. It makes no calls to the assistant, calendar or database.</p>
    <Source repository="zenOs" commit="d95df213bb1b56417ccef54ce6b1b6e0b3ea85a9" file="README.md">Dante actions and access controls</Source>
  </Study>;
}

const events = [
  { name: 'Kłodzko', latitude: 50.438100, longitude: 16.654200, severity: 'Critical', start: 13, end: 20, note: 'The seed describes record water levels on the Nysa Kłodzka.' },
  { name: 'Siechnice', latitude: 51.034700, longitude: 17.147200, severity: 'Critical', start: 13, end: 17, note: 'The seed attributes the inundation to Ślęza River overflow.' },
  { name: 'Wrocław', latitude: 51.107883, longitude: 17.038538, severity: 'Moderate', start: 15, end: 17, note: 'The seed reports a rising Oder and flood barriers that held.' },
  { name: 'Nysa', latitude: 50.474440, longitude: 17.333330, severity: 'Critical', start: 14, end: 19, note: 'The seed describes severe flooding and property damage.' },
  { name: 'Głuchołazy', latitude: 50.308060, longitude: 17.373330, severity: 'High', start: 14, end: 18, note: 'The seed attributes flooding to the Biała Głuchołaska.' },
];

function Floods() {
  const [selected, setSelected] = useState(0);
  const event = events[selected];
  const x = (longitude: number) => 42 + (longitude - 16.5) * 292;
  const y = (latitude: number) => 23 + (51.25 - latitude) * 220;
  return <Study title="Locate the September flood records" kind="ClimateGuard · historical seed records">
    <div className="methods-flood">
      <svg viewBox="0 0 360 260" role="img" aria-label="Longitude and latitude plot of five regions in southwestern Poland">
        {[16.5, 16.75, 17, 17.25, 17.5].map(longitude => <g key={longitude}>
          <line x1={x(longitude)} x2={x(longitude)} y1="23" y2="234" />
          <text x={x(longitude)} y="251" textAnchor="middle">{longitude}°E</text>
        </g>)}
        {[50.5, 50.75, 51, 51.25].map(latitude => <g key={latitude}>
          <line x1="42" x2="334" y1={y(latitude)} y2={y(latitude)} />
          <text x="36" y={y(latitude) + 3} textAnchor="end">{latitude}°N</text>
        </g>)}
        {events.map((item, index) => <g key={item.name} data-selected={selected === index}>
          <circle cx={x(item.longitude)} cy={y(item.latitude)} r={selected === index ? 7 : 4} />
          <text className="methods-map-label" x={x(item.longitude) + (item.longitude > 17.3 ? -10 : 10)} y={y(item.latitude) + (item.name === 'Wrocław' ? -7 : 4)} textAnchor={item.longitude > 17.3 ? 'end' : 'start'}>{item.name}</text>
        </g>)}
      </svg>
      <div>
        <Choice label="Region" value={event.name} options={valueOptions(events.map(item => item.name))}
          onChange={value => setSelected(events.findIndex(item => item.name === value))} />
        <div aria-live="polite" className="methods-event-record">
          <strong>{event.severity}</strong>
          <p>{event.start}–{event.end} September 2024</p>
          <p>{event.note}</p>
        </div>
      </div>
    </div>
    <p>Positions and severity labels come from the API seed. The grid plots coordinates and contains no flood boundary or forecast probability.</p>
    <Source repository="climateGuard" commit="c83a175cfbf0ff2dd7c42f4c8657f465d12fc494" file="src/main/resources/db/migration/V5__seed_data.sql">ClimateGuard migration snapshot</Source>
  </Study>;
}

const votes = ['TRUE', 'FALSE', 'MISLEADING', 'UNVERIFIED'];

function FactCheck() {
  const [first, setFirst] = useState('TRUE');
  const [second, setSecond] = useState('UNVERIFIED');
  const verdict = first === second ? first : 'CONTESTED';
  return <Study title="Test a two-model verdict" kind="BanglaTruth · simulated inputs">
    <div className="methods-jury">
      <div>
        <Choice label="Llama 3.3 · first vote" value={first} options={valueOptions(votes)} onChange={setFirst} />
        <Choice label="Llama 3.1 · second vote" value={second} options={valueOptions(votes)} onChange={setSecond} />
      </div>
      <ArrowDown className="methods-jury-arrow" aria-hidden="true" />
      <div className="methods-verdict" aria-live="polite">
        <span>Jury output</span>
        <strong>{verdict}</strong>
        <p>{first === second ? 'Both votes agree. Agreement alone cannot establish the truth of a claim.' : 'The models disagree. Inspect the sources and seek human review.'}</p>
      </div>
    </div>
    <p>Change the simulated votes to see the aggregation rule. No claim is submitted to a model.</p>
    <Source repository="Banglatruth" commit="4cb714548222170fb9a0cf88e9ae94d18ffe6f6b" file="utils/fact_check.py">Verdict aggregation code</Source>
  </Study>;
}

const languageModels = [
  { title: 'Sentiment', model: 'tabularisai/multilingual-sentiment-analysis', input: 'Multilingual text', output: 'The top sentiment label and model score.', limit: 'The score is the model’s output. Cross-language calibration needs separate evaluation.' },
  { title: 'Emotion', model: 'j-hartmann/emotion-english-distilroberta-base', input: 'The application passes the text to an English classifier.', output: 'A distribution over the labels returned by that endpoint.', limit: 'Accuracy for non-English input is unverified.' },
  { title: 'Topic', model: 'facebook/bart-large-mnli', input: 'Text plus fixed candidate labels, including delivery and pricing.', output: 'The top topic among the supplied labels.', limit: 'An omitted topic cannot appear in the results.' },
];

function Sentiment() {
  const [selected, setSelected] = useState(0);
  const branch = languageModels[selected];
  return <Study title="Follow the text through the classifiers" kind="Multilingual sentiment · model inspection">
    <div className="methods-route" role="group" aria-label="Analysis branch">
      {languageModels.map((item, index) => <button key={item.title} type="button" aria-pressed={selected === index}
        onClick={() => setSelected(index)}>{item.title}</button>)}
    </div>
    <div className="methods-pipeline" aria-live="polite">
      <div><span>Input</span><p>{branch.input}</p></div>
      <ArrowRight size={17} aria-hidden="true" />
      <div><span>Model</span><p>{branch.model}</p></div>
      <ArrowRight size={17} aria-hidden="true" />
      <div><span>Output</span><p>{branch.output}</p></div>
    </div>
    <p>{branch.limit} This exhibit traces the implementation without sending text to the endpoints.</p>
    <Source repository="multilingual-sentiment-analyzer" commit="91063a8541fedea49f7299369eb0ce6211b55f9b" file="analyzer.py">Endpoint and classification implementation</Source>
  </Study>;
}

const bands = [
  { band: 'A', applicants: 81, defaults: 1, rate: 1.23 },
  { band: 'B', applicants: 859, defaults: 13, rate: 1.51 },
  { band: 'C', applicants: 2441, defaults: 163, rate: 6.68 },
  { band: 'D', applicants: 1824, defaults: 277, rate: 15.19 },
  { band: 'E', applicants: 1276, defaults: 964, rate: 75.55 },
];

function wilson95(defaults: number, applicants: number) {
  const proportion = defaults / applicants;
  const z = 1.96;
  const denominator = 1 + z ** 2 / applicants;
  const midpoint = (proportion + z ** 2 / (2 * applicants)) / denominator;
  const radius = z * Math.sqrt(proportion * (1 - proportion) / applicants + z ** 2 / (4 * applicants ** 2)) / denominator;
  return { low: (midpoint - radius) * 100, high: (midpoint + radius) * 100 };
}

function Scorecard() {
  const [selected, setSelected] = useState(0);
  const current = bands[selected];
  const interval = wilson95(current.defaults, current.applicants);
  return <Study title="Compare observed defaults by score band" kind="Credit risk · held-out aggregate">
    <div className="methods-score-axis" aria-hidden="true"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
    <div className="methods-scores" role="group" aria-label="Score bands">
      {bands.map((band, index) => {
        const { low, high } = wilson95(band.defaults, band.applicants);
        return <button key={band.band} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
          <span>{band.band}</span>
          <span className="methods-score-track" aria-hidden="true">
            <span className="methods-score-bar" style={{ width: `${band.rate}%` }} />
            <span className="methods-score-interval" style={{ left: `${low}%`, width: `${high - low}%` }} />
          </span>
          <span>{band.rate}%</span>
        </button>;
      })}
    </div>
    <p aria-live="polite"><strong>Band {current.band}</strong> recorded {current.defaults.toLocaleString('en')} defaults among {current.applicants.toLocaleString('en')} applicants. The approximate 95% Wilson interval is {interval.low.toFixed(2)}–{interval.high.toFixed(2)}%.</p>
    <p>Bars show the observed rates. Whiskers approximate binomial uncertainty from the counts, assuming independent observations. They do not measure performance on a new portfolio or estimate an individual’s risk.</p>
    <Source repository="credit-risk-scoring-model" commit="59ef2d1f54266a9f46d3af2b07fae0cb7eeecfde" file="outputs/risk_band_summary.csv">Aggregate risk-band export</Source>
  </Study>;
}

const exhibits: Partial<Record<string, ComponentType>> = {
  'trust-but-verify': Verification,
  'adni-brain-age': BrainAge,
  'zen-os': Planner,
  climateguard: Floods,
  banglatruth: FactCheck,
  'multilingual-sentiment': Sentiment,
  'credit-risk': Scorecard,
};

export default function MethodsExhibit({ slug }: { slug: string }) {
  const Exhibit = exhibits[slug];
  return Exhibit ? <div className="methods-exhibit"><Exhibit /></div> : null;
}
