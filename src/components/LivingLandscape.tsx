import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { asset } from '../data/assets';
import './landscape.css';

export default function LivingLandscape() {
  const panel = useRef<HTMLElement>(null);
  const [greeted, setGreeted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!panel.current) return;
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    visibility.observe(panel.current);
    return () => visibility.disconnect();
  }, []);

  return <section className="field-notes" ref={panel} data-playing={visible && !paused} data-greeted={greeted}
    aria-labelledby="field-notes-title"
    onPointerMove={event => {
      if (paused || (event.pointerType === 'touch' && !event.isPrimary)) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty('--scene-x', `${((event.clientX - bounds.left) / bounds.width - .5) * 12}px`);
    }}
    onPointerLeave={event => event.currentTarget.style.removeProperty('--scene-x')}
    onPointerCancel={event => event.currentTarget.style.removeProperty('--scene-x')}>
    <picture className="field-notes-land">
      <source media="(max-width: 700px)" srcSet={asset('art/field-notes-mountains-small.webp')} />
      <img src={asset('art/field-notes-mountains.webp')} alt="" loading="lazy" decoding="async" width="1536" height="1024" />
    </picture>
    <div className="field-notes-mist" aria-hidden="true" />
    <div className="field-notes-clouds" aria-hidden="true"><i /><i /></div>
    <div className="field-notes-canopy" aria-hidden="true" />
    <div className="field-notes-copy">
      <div className="field-notes-kicker">ChessFly · Field experiment</div>
      <h2 id="field-notes-title">The anatomy of a decision</h2>
      <p role="status">{greeted ? 'A fly-inspired circuit was trained to predict legal chess moves. Its wiring is the experimental variable.' : 'What happens when a circuit specialized for navigation is asked to learn chess?'}</p>
      <div className="field-notes-controls">
        <a className="pavilion-play impact-action" href="https://claude.ai/artifact/8gRB5DUGNV5WrG3kmYfL8s" target="_blank" rel="noopener noreferrer">Open original chess demo ↗</a>
        <Link className="pavilion-study" to="/projects/chessfly">Explore circuit evidence</Link>
        <button type="button" className="impact-action" aria-pressed={greeted} onClick={() => setGreeted(value => !value)}>
          {greeted ? 'Close the research note' : 'Why chess?'}
        </button>
        <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
          {paused ? 'Resume scene' : 'Pause scene'}
        </button>
      </div>
    </div>
    <div className="field-notes-figure" aria-hidden="true">
      <div className="field-notes-breath">
        <img src={asset('art/field-notes-naturalist.webp')} alt="" width="550" height="602" loading="lazy" decoding="async" />
        <i className="field-notes-eye field-notes-eye-near" />
        <i className="field-notes-eye field-notes-eye-far" />
      </div>
    </div>
    <div className="field-notes-wind" aria-hidden="true"><i /><i /><i /><i /></div>
  </section>;
}
