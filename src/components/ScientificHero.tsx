import { useEffect, useRef, useState } from 'react';
import './scientific-hero.css';

export default function ScientificHero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef({ form: 0, pulse: 0, paused: false, yaw: .35, pitch: .12, zoom: 1 });
  const [form, setForm] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const g = c.getContext('2d');
    if (!g) return;
    const state = controls.current;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seed = 41;
    const rand = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const points = Array.from({length: 6500}, (_, i) => {
      const a = rand()*Math.PI*2, z = rand()*2-1, r = Math.sqrt(1-z*z), depth = .65+.35*rand();
      const lobe = i%2 ? 1 : -1;
      const fold = 1+.08*Math.sin(a*13+z*9)+.06*Math.cos(z*24);
      const x = lobe*.52 + r*Math.cos(a)*.59*fold*depth;
      const y = z*.66*fold*depth;
      const zz = r*Math.sin(a)*.77*depth;
      const b = i*.035, rr = .45+.3*rand();
      return { shapes: [[x,y,zz], [Math.cos(b)*rr, Math.sin(b)*rr, (rand()-.5)*.24], [Math.sin(b)*(.7+.3*Math.cos(b*.13)), Math.sin(b*2)*.48, Math.cos(b)*.6]], x,y,z:zz, phase:rand()*6.28, hot:rand()>.88 };
    });
    let w=1,h=1,frame=0,last=0,t=0,visible=true,dirty=true;
    let pointer={x:-1000,y:-1000}, drag=false, px=0,py=0;
    const resize=()=>{ const box=c.getBoundingClientRect(); w=box.width;h=box.height;const d=Math.min(devicePixelRatio,1.5);c.width=Math.max(1,w*d);c.height=Math.max(1,h*d);g.setTransform(d,0,0,d,0,0);dirty=true; };
    const observer=new ResizeObserver(resize);observer.observe(c);resize();
    const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;dirty=true;});intersection.observe(c);
    const down=(e:PointerEvent)=>{drag=true;px=e.clientX;py=e.clientY;c.setPointerCapture(e.pointerId);state.pulse=1;dirty=true;};
    const move=(e:PointerEvent)=>{const b=c.getBoundingClientRect();pointer={x:e.clientX-b.left,y:e.clientY-b.top};if(drag){state.yaw+=(e.clientX-px)*.009;state.pitch=Math.max(-1.5,Math.min(1.5,state.pitch+(e.clientY-py)*.009));px=e.clientX;py=e.clientY;}dirty=true;};
    const up=()=>{drag=false;};const leave=()=>{pointer={x:-1000,y:-1000};dirty=true;};
    c.addEventListener('pointerdown',down);c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('pointerleave',leave);
    const draw=(now:number)=>{
      frame=requestAnimationFrame(draw);
      if(!visible||document.hidden||now-last<32)return;
      last=now;
      if(!reduced&&!state.paused){t+=.032;if(!drag)state.yaw+=.003;}
      const active=state.pulse>.01;
      if(reduced||state.paused){if(!dirty&&!active&&points.every(p=>Math.abs(p.x-p.shapes[state.form][0])<.001))return;}
      dirty=false;state.pulse*=.94;
      g.fillStyle='#242d31';g.fillRect(0,0,w,h);
      const scale=Math.min(w*.37,h*.39)*state.zoom,cx=w/2,cy=h*.49;
      const co=Math.cos(state.yaw),si=Math.sin(state.yaw),cp=Math.cos(state.pitch),sp=Math.sin(state.pitch);
      g.strokeStyle='#ffffff12';g.lineWidth=1;
      for(let i=1;i<4;i++){g.beginPath();g.ellipse(cx,cy,scale*(.7+i*.22),scale*(.25+i*.12),-.25,0,Math.PI*2);g.stroke();}
      const projected=points.map(p=>{
        const target=p.shapes[state.form], k=reduced?1:.075;
        p.x+=(target[0]-p.x)*k;p.y+=(target[1]-p.y)*k;p.z+=(target[2]-p.z)*k;
        const x=p.x*co-p.z*si,z=p.x*si+p.z*co,y=p.y*cp-z*sp,zz=p.y*sp+z*cp;
        const perspective=3/(3+zz);
        let sx=cx+x*scale*perspective,sy=cy+y*scale*perspective;
        const dx=sx-pointer.x,dy=sy-pointer.y,d=Math.hypot(dx,dy)+.01;
        if(!reduced&&d<75){sx+=dx/d*(75-d)*.27;sy+=dy/d*(75-d)*.27;}
        return {sx,sy,zz,p};
      }).sort((a,b)=>b.zz-a.zz);
      for(const q of projected){
        const lit=q.p.hot&&Math.sin(q.p.phase+t*2)>.1;
        const wave=active&&Math.abs(Math.hypot(q.sx-cx,q.sy-cy)/scale-(1-state.pulse)*1.6)<.12;
        g.globalAlpha=wave?1:lit?.85:Math.max(.15,.55-q.zz*.27);
        g.fillStyle=wave?'#f3b39b':lit?'#85d5d0':'#f3f1e9';
        const size=wave?2.3:lit?1.7:Math.max(.65,1.25-q.zz*.35);
        g.fillRect(q.sx,q.sy,size,size);
      }
      g.globalAlpha=1;
    };
    frame=requestAnimationFrame(draw);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();c.removeEventListener('pointerdown',down);c.removeEventListener('pointermove',move);c.removeEventListener('pointerup',up);c.removeEventListener('pointercancel',up);c.removeEventListener('pointerleave',leave);};
  },[]);
  const select=(n:number)=>{controls.current.form=n;controls.current.pulse=1;setForm(n);};
  return <figure className="scientific-hero">
    <div className="scientific-hero-top"><span>FIG. 01 / COMPUTATIONAL STUDIES</span><span>INTERACTIVE</span></div>
    <canvas ref={canvas} aria-label="Illustrative three-dimensional particle artwork. Drag to rotate." />
    <div className="scientific-hero-controls">
      {['Neural form','Ring attractor','Energy field'].map((name,i)=><button key={name} aria-pressed={form===i} onClick={()=>select(i)}>{name}</button>)}
      <button onClick={()=>{controls.current.pulse=1;}}>Pulse</button>
      <button onClick={()=>{controls.current.paused=!paused;setPaused(!paused);controls.current.pulse=1;}}>{paused?'Resume':'Pause'}</button>
      <button aria-label="Zoom in" onClick={()=>{controls.current.zoom=Math.min(1.7,controls.current.zoom+.15);controls.current.pulse=1;}}>+</button>
      <button aria-label="Zoom out" onClick={()=>{controls.current.zoom=Math.max(.6,controls.current.zoom-.15);controls.current.pulse=1;}}>−</button>
      <button onClick={()=>{Object.assign(controls.current,{yaw:.35,pitch:.12,zoom:1,pulse:1});}}>Reset</button>
    </div>
    <figcaption>Procedural artwork · not anatomical or experimental data. Drag to explore.</figcaption>
  </figure>;
}
