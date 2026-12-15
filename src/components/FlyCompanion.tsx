import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useExperience } from './ExperienceMode';
import './fly-companion.css';

type Preference = 'live' | 'paused' | 'hidden';
const storageKey = 'yad-fly-companion';
function initial(): Preference {
  try { const v = localStorage.getItem(storageKey); return v === 'hidden' || v === 'paused' ? v : 'live'; } catch { return 'live'; }
}
export default function FlyCompanion() {
  const { pathname } = useLocation();
  const { mode } = useExperience();
  const [pref, setPref] = useState<Preference>(initial);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fly = useRef<HTMLDivElement>(null);
  const route = useRef(pathname);
  const reaction = useRef(0);
  const position = useRef({ x: 0, y: 0, ready: false });
  useEffect(() => { route.current = pathname; reaction.current = performance.now() + 1800; }, [pathname]);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(mq.matches);
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  const moving = pref === 'live' && mode === 'experience' && !reduced;
  function choose(value: Preference) {
    setPref(value);
    try { localStorage.setItem(storageKey, value); } catch { /* optional storage */ }
  }
  useEffect(() => {
    const el = fly.current;
    if (!el || !moving) return;
    let frame = 0, last = 0, elapsed = 0, lastInput = performance.now();
    const p = position.current;
    const react = (e: Event) => {
      lastInput = performance.now();
      if (e.target instanceof Element && e.target.closest('button,a,canvas,[data-fly-react]')) reaction.current = lastInput + 1600;
    };
    const awake = () => { lastInput = performance.now(); };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (document.hidden) { last = now; return; }
      const dt = last ? Math.min((now-last)/1000,.05) : .016; last = now;
      const calm = /research|cv|about|contact/.test(route.current);
      const chess = /chessfly/.test(route.current);
      const resting = now-lastInput > 22000 || Math.floor(now/12000)%3===2;
      const active = reaction.current > now;
      elapsed += dt * (resting ? 0 : calm ? .45 : active ? 1.65 : 1);
      const w = innerWidth, h = innerHeight;
      const left = Math.floor(elapsed/12)%2===0;
      const margin = w < 600 ? 13 : 23;
      const tx = (left ? margin : w-margin-25) + (resting ? 0 : Math.sin(elapsed*1.7)*(w<600?3:8));
      const ty = Math.max(105, Math.min(h-105, h*(chess ? .48 : .43) + Math.sin(elapsed*.7)*h*.19 + (active?Math.sin(elapsed*6)*12:0)));
      if(!p.ready){p.x=tx;p.y=ty;p.ready=true;}
      // Use edge corridors only; crossing the viewport is intentionally avoided.
      if(Math.abs(tx-p.x)>w*.5)p.x=tx;
      const dx=tx-p.x,dy=ty-p.y,k=1-Math.exp(-dt*3);
      p.x+=dx*k;p.y+=dy*k;
      el.style.transform = 'translate3d('+p.x+'px,'+p.y+'px,0) rotate('+Math.max(-25,Math.min(25,dy*.35))+'deg)';
      el.dataset.resting=String(resting);
      el.dataset.active=String(active);
    };
    document.addEventListener('pointerdown',react,{passive:true});
    document.addEventListener('pointermove',awake,{passive:true});
    document.addEventListener('keydown',react);
    frame=requestAnimationFrame(tick);
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener('pointerdown',react);document.removeEventListener('pointermove',awake);document.removeEventListener('keydown',react);};
  },[moving]);
  return <>
    {pref !== 'hidden' && mode === 'experience' && <div ref={fly} className="yad-live-fly" data-moving={moving} aria-hidden="true">
      <svg viewBox="0 0 42 46" width="30" height="33">
        <g fill="none" stroke="#39413a" strokeWidth="1.25" strokeLinecap="round"><path d="M17 19l-9-5-4 3M25 19l9-5 4 3M16 24l-10 3-3 6M26 24l10 3 3 6M18 30l-7 9M24 30l7 9M18 12l-4-5M24 12l4-5"/></g>
        <ellipse className="fly-wing fly-wing-left" cx="12" cy="22" rx="8" ry="15" transform="rotate(-32 12 22)" fill="#d9e8e5" fillOpacity=".75" stroke="#819b99" strokeWidth=".7"/>
        <ellipse className="fly-wing fly-wing-right" cx="30" cy="22" rx="8" ry="15" transform="rotate(32 30 22)" fill="#d9e8e5" fillOpacity=".75" stroke="#819b99" strokeWidth=".7"/>
        <ellipse cx="21" cy="28" rx="6" ry="12" fill="#353b35" stroke="#d7d1bd" strokeWidth=".7"/>
        <path d="M16 27h10M17 31h8M18 35h6" stroke="#9d8b63" strokeWidth="1"/>
        <circle cx="21" cy="18" r="7" fill="#494f43"/>
        <circle cx="21" cy="11" r="6" fill="#303831"/>
        <ellipse cx="17.5" cy="10" rx="3" ry="4" fill="#a34d3e"/><ellipse cx="24.5" cy="10" rx="3" ry="4" fill="#a34d3e"/>
      </svg>
    </div>}
    <div className="fly-preference" role="group" aria-label="Live fly companion preferences">
      <span>Field companion</span>
      <select aria-label="Fly motion" value={pref} onChange={e=>choose(e.target.value as Preference)}>
        <option value="live">Live flight</option><option value="paused">Pause fly</option><option value="hidden">Hide fly</option>
      </select>
      {(mode==='academic'||reduced) && <small>{mode==='academic'?'Quiet academic mode':'Reduced motion respected'}</small>}
    </div>
  </>;
}
