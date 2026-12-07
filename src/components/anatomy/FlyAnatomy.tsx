import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, CirclePause, CirclePlay, Minus, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type PointerEvent } from 'react';
import { anatomyAsset, readGeometry, readMetadata, readPartners, type AnatomyMetadata, type Geometry, type Level, type ModelPartners } from './geometry';
import { createRenderer, initialCamera, type AnatomyFilter, type Camera, type Renderer } from './renderer';
import './anatomy.css';

const sourceRecord = 'https://doi.org/10.5281/zenodo.10877326';
const familyNames: Record<string, string> = { Delta7: 'Δ7', PEN_a: 'PEN-a', PEN_b: 'PEN-b' };
const nameOf = (family: string) => familyNames[family] ?? family;
const familyDescription: Record<string, string> = {
  EPG: 'Compass neurons in the FlyWire circuit model.',
  EPGt: 'EPGt cells in the FlyWire circuit model.',
  PEN_a: 'PEN-a neurons in the FlyWire circuit model.',
  PEN_b: 'PEN-b neurons in the FlyWire circuit model.',
  PEG: 'PEG neurons in the FlyWire circuit model.',
  Delta7: 'Δ7 neurons in the FlyWire circuit model.',
  ER: 'Ring neurons in the FlyWire circuit model.',
};

interface Props {
  compact?: boolean;
  title?: string;
  className?: string;
  intro?: ReactNode;
}

export default function FlyAnatomy({ compact = false, title = 'Fly compass circuit', className = '', intro }: Props) {
  const hint = useId();
  const heading = useId();
  const detailInput = useId();
  const neuronInput = useId();
  const wiringInput = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const renderer = useRef<Renderer | null>(null);
  const loadedGeometry = useRef<{ description: AnatomyMetadata; detail: Level; geometry: Geometry } | null>(null);
  const currentCamera = useRef<Camera>({ ...initialCamera });
  const targetCamera = useRef<Camera>({ ...initialCamera });
  const filter = useRef<AnatomyFilter>({ selected: -1, hovered: -1, family: -1, isolated: false });
  const redraw = useRef(() => {});
  const pointers = useRef(new Map<number, { x: number; y: number; originX: number; originY: number }>());
  const wasPinching = useRef(false);
  const previousHover = useRef(0);
  const [started, setStarted] = useState(!compact || Boolean(intro));
  const [metadata, setMetadata] = useState<AnatomyMetadata>();
  const [partners, setPartners] = useState<ModelPartners[]>();
  const [level, setLevel] = useState<Level>('overview');
  const [loadedLevel, setLoadedLevel] = useState<Level>();
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<Renderer['mode']>();
  const [forceCanvas, setForceCanvas] = useState(false);
  const [error, setError] = useState('');
  const [partnersError, setPartnersError] = useState('');
  const [family, setFamily] = useState(-1);
  const [selected, setSelected] = useState(-1);
  const [hovered, setHovered] = useState(-1);
  const [isolated, setIsolated] = useState(false);
  const [spinning, setSpinning] = useState(Boolean(intro));
  const [chapter, setChapter] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [variant, setVariant] = useState(0);
  const motion = useRef({ spinning, reducedMotion });

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(media.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    motion.current = { spinning, reducedMotion };
    redraw.current();
  }, [spinning, reducedMotion]);

  useEffect(() => {
    filter.current = { selected, hovered, isolated, family };
    redraw.current();
  }, [selected, hovered, isolated, family]);

  useEffect(() => {
    if (!started || !viewport.current) return;
    let visible = true;
    let frame = 0;
    let previous = 0;
    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function draw(time: number) {
      frame = 0;
      const previousTime = previous || time;
      previous = time;
      const animate = motion.current.spinning && !motion.current.reducedMotion;
      const target = targetCamera.current;
      if (animate) target.yaw += Math.min(40, time - previousTime) * 0.00022;
      const current = currentCamera.current;
      const factor = motion.current.reducedMotion ? 1 : 0.46;
      current.yaw += (target.yaw - current.yaw) * factor;
      current.pitch += (target.pitch - current.pitch) * factor;
      current.zoom += (target.zoom - current.zoom) * factor;
      renderer.current?.draw(current, filter.current);
      const unsettled = Math.abs(target.yaw - current.yaw) + Math.abs(target.pitch - current.pitch) + Math.abs(target.zoom - current.zoom) > 0.001;
      if (animate || unsettled) schedule();
    }

    redraw.current = schedule;
    const resize = new ResizeObserver(schedule);
    resize.observe(viewport.current);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = 0;
      if (visible) schedule();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    intersection.observe(viewport.current);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      redraw.current = () => {};
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const abort = new AbortController();
    setLoading(true);
    setError('');
    async function load() {
      try {
        const cached = loadedGeometry.current;
        const description = cached?.description ?? await readMetadata(abort.signal);
        const geometry = cached?.detail === level ? cached.geometry : await readGeometry(description, level, abort.signal);
        if (!canvas.current || abort.signal.aborted) return;
        loadedGeometry.current = { description, detail: level, geometry };
        let next: Renderer;
        try {
          next = createRenderer(canvas.current, geometry, forceCanvas);
        } catch (reason) {
          if (forceCanvas) throw reason;
          renderer.current?.dispose();
          renderer.current = null;
          setLoadedLevel(undefined);
          setForceCanvas(true);
          return;
        }
        renderer.current?.dispose();
        renderer.current = next;
        setMetadata(description);
        setLoadedLevel(level);
        setMode(next.mode);
        redraw.current();
      } catch (reason) {
        if (abort.signal.aborted) return;
        setError(reason instanceof Error ? reason.message : 'FlyWire anatomy could not be displayed.');
      } finally {
        if (!abort.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => abort.abort();
  }, [started, level, retry, forceCanvas]);

  useEffect(() => {
    const element = canvas.current;
    if (!started || !element) return;
    function wheel(event: WheelEvent) {
      if (!renderer.current || !event.ctrlKey) return;
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.0018));
    }
    function contextLost(event: Event) {
      event.preventDefault();
      renderer.current?.dispose();
      renderer.current = null;
      setLoadedLevel(undefined);
      setForceCanvas(true);
    }
    element.addEventListener('webglcontextlost', contextLost);
    element.addEventListener('wheel', wheel, { passive: false });
    return () => {
      element.removeEventListener('webglcontextlost', contextLost);
      element.removeEventListener('wheel', wheel);
    };
  }, [started, forceCanvas]);

  useEffect(() => {
    if (selected < 0 || partners) return;
    const abort = new AbortController();
    readPartners(abort.signal).then(result => setPartners(result)).catch(() => {
      if (!abort.signal.aborted) setPartnersError('Connection summaries could not be loaded.');
    });
    return () => abort.abort();
  }, [selected, partners]);

  function rotate(yaw: number, pitch = 0) {
    const target = targetCamera.current;
    target.yaw += yaw;
    target.pitch = Math.min(1.48, Math.max(-1.48, target.pitch + pitch));
    redraw.current();
  }

  function zoom(factor: number) {
    const target = targetCamera.current;
    target.zoom = Math.min(3.35, Math.max(0.55, target.zoom * factor));
    redraw.current();
  }

  function reset() {
    targetCamera.current = { ...initialCamera };
    setSpinning(false);
    redraw.current();
  }

  function select(index: number) {
    if (index >= 0 && metadata && family >= 0 && metadata.neurons[index].family !== metadata.families[family]) setFamily(-1);
    setSelected(index);
    if (index < 0) setIsolated(false);
  }

  function chooseFamily(next: number) {
    setFamily(next);
    if (next >= 0 && metadata && metadata.neurons[selected]?.family !== metadata.families[next]) select(-1);
  }

  const chapters = [
    { title: 'Whole circuit', family: '', camera: initialCamera, text: 'Start with the bilateral compass circuit.' },
    { title: 'Heading cells', family: 'EPG', camera: { yaw: .38, pitch: -.34, zoom: 1.27 }, text: 'EPG cells carry a representation of heading.' },
    { title: 'Circuit partners', family: 'Delta7', camera: { yaw: -.45, pitch: .31, zoom: 1.19 }, text: 'Δ7 cells provide a distinct view of the compass wiring.' },
  ];

  function openChapter(index: number) {
    if (!metadata) return;
    const next = chapters[index];
    setChapter(index);
    setSpinning(false);
    setHovered(-1);
    setSelected(-1);
    setIsolated(false);
    setFamily(metadata.families.indexOf(next.family));
    targetCamera.current = { ...next.camera };
    redraw.current();
  }

  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!loadedLevel || event.button > 0) return;
    const { pointerId, clientX: x, clientY: y } = event;
    event.currentTarget.setPointerCapture(pointerId);
    pointers.current.set(pointerId, { x, y, originX: x, originY: y });
    if (pointers.current.size === 1) wasPinching.current = false;
    else wasPinching.current = true;
    setSpinning(false);
    setHovered(-1);
  }

  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const previous = pointers.current.get(event.pointerId);
    const { clientX: x, clientY: y } = event;
    if (!previous) {
      if (event.pointerType === 'mouse' && event.timeStamp - previousHover.current > 95 && !spinning) {
        previousHover.current = event.timeStamp;
        const bounds = event.currentTarget.getBoundingClientRect();
        const cell = renderer.current?.pick(x - bounds.left, y - bounds.top, currentCamera.current, filter.current);
        setHovered(cell ?? -1);
      }
      return;
    }
    if (pointers.current.size > 1) {
      const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)?.[1];
      if (other) {
        const oldSpan = Math.hypot(previous.x - other.x, previous.y - other.y);
        const span = Math.hypot(x - other.x, y - other.y);
        if (oldSpan > 3 && span > 3) zoom(span / oldSpan);
      }
    } else {
      rotate((x - previous.x) * 0.009, (y - previous.y) * 0.009);
    }
    pointers.current.set(event.pointerId, { ...previous, x, y });
  }

  function pointerUp(event: PointerEvent<HTMLCanvasElement>) {
    const start = pointers.current.get(event.pointerId);
    pointers.current.delete(event.pointerId);
    if (!start || wasPinching.current || Math.hypot(event.clientX - start.originX, event.clientY - start.originY) > 6) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const picked = renderer.current?.pick(event.clientX - bounds.left, event.clientY - bounds.top, currentCamera.current, filter.current);
    if (picked !== undefined && picked >= 0) select(picked);
  }

  function cameraKey(event: KeyboardEvent<HTMLCanvasElement>) {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => rotate(-0.2),
      ArrowRight: () => rotate(0.2),
      ArrowUp: () => rotate(0, -0.2),
      ArrowDown: () => rotate(0, 0.2),
      '+': () => zoom(1.18),
      '=': () => zoom(1.18),
      '-': () => zoom(1 / 1.18),
      Home: reset,
      Escape: () => select(-1),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  const selection = metadata?.neurons[selected];
  const hoverCell = metadata?.neurons[hovered];
  const selectionFamily = metadata?.families[family];
  const selectedSummary = partners?.[variant]?.neurons[selected];
  const counts = metadata?.levels[loadedLevel ?? 'overview'];

  return (
    <section className={`fly-anatomy ${compact ? 'fly-anatomy--compact' : ''} ${intro ? 'fly-anatomy--immersive' : ''} ${className}`} aria-labelledby={heading}>
      <div className="fly-anatomy-stage">
        {intro}
        <header className="fly-anatomy-heading">
          <div>
            <p className="fly-anatomy-label">Drosophila · FlyWire 783</p>
            <h2 id={heading}>{title}</h2>
          </div>
          <a href={sourceRecord}>Anatomical data <ArrowUpRight size={13} aria-hidden="true" /></a>
        </header>
        <div className="fly-anatomy-viewport" ref={viewport}>
          {!loadedLevel && <img className="fly-anatomy-preview" src={anatomyAsset('overview.webp')}
            alt="Front projection of FlyWire compass-neuron skeletons, with EPG cells highlighted in cyan" width="1152" height="780" loading={compact ? 'eager' : 'lazy'} decoding="async" />}
          {started && <canvas key={forceCanvas ? 'canvas2d' : 'auto'} ref={canvas} tabIndex={loadedLevel ? 0 : -1} aria-label="Interactive fly neuron skeletons" aria-describedby={hint}
            className={loadedLevel ? 'fly-anatomy-canvas fly-anatomy-canvas--ready' : 'fly-anatomy-canvas'}
            onKeyDown={cameraKey} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
            onPointerCancel={event => pointers.current.delete(event.pointerId)}
            onLostPointerCapture={event => pointers.current.delete(event.pointerId)}
            onPointerLeave={() => setHovered(-1)}
          />}
          {!started && <button className="fly-anatomy-enter" type="button" onClick={() => setStarted(true)}><CirclePlay aria-hidden="true" size={18} /> Explore the circuit</button>}
          {loading && <p className="fly-anatomy-state" role="status">Loading {level === 'overview' ? 'overview' : 'full branches'}…</p>}
          {error && <div className="fly-anatomy-state" role="status">{error} <button type="button" onClick={() => setRetry(value => value + 1)}>Retry</button></div>}
          {loadedLevel && intro && !reducedMotion && <button className="fly-anatomy-orbit" type="button" aria-label={spinning ? 'Pause orbit' : 'Play orbit'}
            onClick={() => setSpinning(!spinning)}>{spinning ? <CirclePause size={18} /> : <CirclePlay size={18} />}</button>}
          {loadedLevel && <span className="fly-anatomy-coordinate">{hoverCell ? `${hoverCell.type} · …${hoverCell.id.slice(-6)}` : 'SKELETON COORDINATES · μm'}</span>}
        </div>
        <div className="fly-anatomy-legend">
          <p id={hint}>{loadedLevel
            ? 'Drag to orbit · tap a branch to select · pinch or use zoom controls'
            : 'Frontal projection · EPG cells in cyan'}</p>
          <p>{counts && loadedLevel
            ? `${metadata?.neurons.length} neurons · ${counts.vertices.toLocaleString('en')} vertices${mode === 'canvas' ? ' · 2D preview (sampled)' : ''}`
            : 'Fly compass neurons · CC BY 4.0'}</p>
        </div>
      </div>
      {intro && <div className="anatomy-chapters">
        <div role="group" aria-label="Scientific chapters">
          {chapters.map((item, index) => <button type="button" className="impact-action" key={item.title}
            disabled={!loadedLevel} aria-pressed={chapter === index} onClick={() => openChapter(index)}>
            <span aria-hidden="true">0{index + 1}</span> {item.title}
          </button>)}
        </div>
        <p role="status">{chapters[chapter].text}</p>
      </div>}
      {loadedLevel && metadata && <div className="fly-anatomy-instrument">
        <div className="fly-anatomy-toolrow">
          <div className="fly-anatomy-camera" role="group" aria-label="Anatomy camera controls">
            <button type="button" aria-label="Rotate left" onClick={() => rotate(-0.2)}><ArrowLeft size={17} /></button>
            <button type="button" aria-label="Rotate right" onClick={() => rotate(0.2)}><ArrowRight size={17} /></button>
            <button type="button" aria-label="Tilt up" onClick={() => rotate(0, -0.2)}><ArrowUp size={17} /></button>
            <button type="button" aria-label="Tilt down" onClick={() => rotate(0, 0.2)}><ArrowDown size={17} /></button>
            <button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.18)}><Minus size={17} /></button>
            <button type="button" aria-label="Zoom in" onClick={() => zoom(1.18)}><Plus size={17} /></button>
            <button type="button" aria-label="Reset camera" onClick={reset}><RotateCcw size={17} /></button>
            {!intro && !reducedMotion && <button type="button" aria-label={spinning ? 'Pause orbit' : 'Play orbit'} onClick={() => setSpinning(!spinning)}>
              {spinning ? <CirclePause size={17} /> : <CirclePlay size={17} />}
            </button>}
          </div>
          <div className="fly-anatomy-select"><label htmlFor={detailInput}>Detail</label> <select id={detailInput} value={level} disabled={loading} onChange={event => setLevel(event.target.value as Level)}>
            <option value="overview">Fast overview</option><option value="full">Full branches</option>
          </select></div>
        </div>
        <div className="fly-anatomy-families" role="group" aria-label="Cell family">
          <button type="button" aria-pressed={family < 0} onClick={() => chooseFamily(-1)}>All cells</button>
          {metadata.families.map((name, index) => <button key={name} type="button" aria-pressed={family === index} onClick={() => chooseFamily(index)}>{nameOf(name)}</button>)}
        </div>
        {selectionFamily && <p className="fly-anatomy-note">{familyDescription[selectionFamily]} {metadata.neurons.filter(neuron => neuron.family === selectionFamily).length} reconstructed cells.</p>}
        <div className="fly-anatomy-toolrow">
          <div className="fly-anatomy-select"><label htmlFor={neuronInput}>Neuron</label> <select id={neuronInput} value={selected} onChange={event => select(Number(event.target.value))}>
            <option value={-1}>Select a root ID</option>
            {metadata.neurons.map((neuron, index) => (family < 0 || neuron.family === selectionFamily) &&
              <option key={neuron.id} value={index}>{nameOf(neuron.family)} · {neuron.id}</option>)}
          </select></div>
          <button className="fly-anatomy-isolate" type="button" disabled={!selection} aria-pressed={isolated} onClick={() => setIsolated(!isolated)}>
            {isolated ? 'Show neighboring cells' : 'Isolate selected cell'}
          </button>
        </div>
        {selection && <div className="fly-anatomy-selection" aria-live="polite">
          <p className="fly-anatomy-note"><strong>{selection.type}</strong> · FlyWire root <code>{selection.id}</code></p>
          {partnersError && <p className="fly-anatomy-note">{partnersError}</p>}
          {!partners && !partnersError && <p className="fly-anatomy-note" role="status">Loading model connectivity…</p>}
          {partners && selectedSummary && <div className="fly-anatomy-connections">
            <div className="fly-anatomy-select"><label htmlFor={wiringInput}>Wiring reconstruction</label> <select id={wiringInput} value={variant} onChange={event => setVariant(Number(event.target.value))}>
              {partners.map((entry, index) => <option key={entry.name} value={index}>{entry.name}</option>)}
            </select></div>
            <p>{selectedSummary.incoming} incoming model edges · {selectedSummary.outgoing} outgoing model edges</p>
            <div className="fly-anatomy-partners">
              {(['strongestInputs', 'strongestOutputs'] as const).map((direction, number) => (
                <div key={direction}>
                  <h3>{number === 0 ? 'Strongest modeled inputs' : 'Strongest modeled outputs'}</h3>
                  {selectedSummary[direction].length ? <ul>
                    {selectedSummary[direction].map(([index, weight]) => <li key={index}>
                      <button type="button" aria-label={`Select ${metadata.neurons[index].type} neuron ${metadata.neurons[index].id}`} onClick={() => select(index)}>{metadata.neurons[index].type} · …{metadata.neurons[index].id.slice(-6)}</button>
                      <code>{weight.toPrecision(3)}</code>
                    </li>)}
                  </ul> : <p>No model edges in this direction.</p>}
                </div>
              ))}
            </div>
            <p className="fly-anatomy-note">Ranked by absolute model weight. The three variants share FlyWire root IDs and the same displayed anatomy. Weights and skeleton segments are separate from synapse measurements.</p>
          </div>}
        </div>}
        <p className="fly-anatomy-note">Schlegel and Jefferis (2024). {loadedLevel === 'full' ? 'Skeletons simplified at 0.25 μm.' : 'Overview omits terminal twigs shorter than 5 μm.'} <a href={anatomyAsset('LICENSE.md')}>Attribution and processing</a></p>
      </div>}
    </section>
  );
}
