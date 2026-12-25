'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setRunning(!motion.matches);
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);

  const phase = useRef(0);
  useEffect(() => {
    const canvas = ref.current!;
    const figure = canvas.parentElement!;
    const size = canvas.clientWidth <= 340 ? 672 : 1120;
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createLinearGradient(100, 120, 445, 405);
    gradient.addColorStop(0, '#afffee');
    gradient.addColorStop(.42, '#42e8cb');
    gradient.addColorStop(1, '#549aff');
    // Sample a trefoil and sweep a circular cross-section along its tangent.
    const points = Array.from({length: 361}, (_, i) => {
      const t = i * Math.PI / 180;
      const x = Math.sin(t) + 2*Math.sin(2*t);
      const y = Math.cos(t) - 2*Math.cos(2*t);
      const dx = Math.cos(t) + 4*Math.cos(2*t);
      const dy = -Math.sin(t) + 4*Math.sin(2*t);
      const length = Math.hypot(dx,dy);
      return {x,y,nx:dy/length,ny:-dx/length,z:Math.sin(3*t),
        c:.84*Math.cos(2*t),s:.84*Math.sin(2*t)};
    });
    let frame = 0, last = 0;
    function draw(now: number) {
      if (running) frame = requestAnimationFrame(draw);
      if (last && now-last < 30) return;
      if (last) phase.current = (phase.current + Math.min(now-last,80) * 2*Math.PI/18000) % (2*Math.PI);
      last = now;
      ctx.setTransform(size/560,0,0,size/560,0,0);
      ctx.clearRect(0,0,560,560);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = .85;
      // One full turn with a gentle change in viewing angle.
      const turn = phase.current;
      const tilt = .38 * Math.sin(2*turn);
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const cos = Math.cos(turn), sin = Math.sin(turn);
      for (let k=0;k<88;k++) {
        ctx.beginPath();
        const a = k*Math.PI/44 + phase.current;
        const ca = Math.cos(a), sa = Math.sin(a);
        for (const {x,y,nx,ny,z,c,s} of points) {
          const r = c*ca - s*sa;
          const depth = z + s*ca + c*sa;
          const u = x + r*nx, v = y + r*ny;
          const height = v*ct - depth*st;
          const distance = v*st + depth*ct;
          const scale = 66 + 4*distance;
          ctx.lineTo(280 + scale*(u*cos + height*sin), 280 - scale*(height*cos - u*sin));
        }
        ctx.stroke();
      }
    }
    let visible = false;
    function resume() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden && Number(getComputedStyle(figure).opacity)>0) draw(performance.now());
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    observer.observe(canvas);
    const events = ['animationstart','animationend','animationcancel'];
    events.forEach(event=>figure.addEventListener(event,resume));
    document.addEventListener('visibilitychange',resume);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      events.forEach(event=>figure.removeEventListener(event,resume));
      document.removeEventListener('visibilitychange',resume);
    };
  }, [running]);
  return <figure className="sculpture">
    <canvas ref={ref} width="1120" height="1120" aria-hidden="true"/>
    <figcaption>Fig. 01 &nbsp; / &nbsp; Trefoil knot
      <button aria-label={running ? 'Pause animation' : 'Play animation'} onClick={()=>setRunning(!running)}>
        {running ? <Pause size={14}/> : <Play size={14}/>}
      </button>
    </figcaption>
  </figure>;
}
