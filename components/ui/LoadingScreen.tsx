'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

function playIntro(player: HTMLAudioElement) {
  const clock = player.closest('.preloader')?.getAnimations()[0];
  const elapsed = Number(clock?.currentTime ?? 0) / 1000;
  if (elapsed >= 3 || document.hidden) return;
  player.currentTime = elapsed;
  void player.play().catch(() => {
    // Some browsers require a gesture before audible playback.
  });
}

function IntroSound() {
  const audio = useRef<HTMLAudioElement>(null);
  const muted = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = audio.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      muted.current = localStorage.getItem('at-intro-muted') === 'yes';
    } catch { /* Storage may be disabled. */ }
    function start() {
      if (!muted.current && player.paused) playIntro(player);
    }
    function retry(event: Event) {
      if (event.target instanceof Element && event.target.closest('.intro-sound')) return;
      start();
    }
    function visibility() {
      if (document.hidden) player.pause();
      else start();
    }
    const frame = requestAnimationFrame(start);
    document.addEventListener('click', retry, true);
    document.addEventListener('keydown', retry, true);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('click', retry, true);
      document.removeEventListener('keydown', retry, true);
      document.removeEventListener('visibilitychange', visibility);
      player.pause();
    };
  }, []);

  function toggle() {
    const player = audio.current!;
    const mute = !player.paused;
    muted.current = mute;
    if (mute) player.pause();
    else playIntro(player);
    try { localStorage.setItem('at-intro-muted', mute ? 'yes' : 'no'); } catch {}
  }

  return <>
    <audio ref={audio} src="/at-intro.wav?v=2" preload="auto" onPlaying={()=>setPlaying(true)}
      onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>
    <button type="button" className="intro-sound" onClick={toggle}>
      {playing ? <Volume2 size={16}/> : <VolumeX size={16}/>}
      {playing ? 'Mute intro' : 'Play sound'}
    </button>
  </>;
}

export function LoadingScreen({ onDone }: { onDone?: () => void }) {
  const [stage, setStage] = useState<'loading' | 'leaving' | 'done'>('loading');
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const flight = mark.current;
    let exit: number | undefined;
    function onLanding(event: TransitionEvent) {
      if (event.target === flight && event.propertyName === 'transform') done();
    }
    function done() {
      clearTimeout(exit);
      flight?.removeEventListener('transitionend', onLanding);
      window.removeEventListener('resize', align);
      setStage('done');
      onDone?.();
    }
    function align() {
      const logo = mark.current;
      const badge = document.querySelector('nav .at-mark');
      if (!logo || !badge) return false;
      const target = badge.getBoundingClientRect();
      // Layout offsets stay stable while the wrapper is moving.
      const dx = target.left + target.width / 2 - logo.offsetLeft - logo.offsetWidth / 2;
      const dy = target.top + target.height / 2 - logo.offsetTop - logo.offsetHeight / 2;
      logo.style.setProperty('--dock', `translate(${dx}px,${dy}px) scale(${target.width / logo.offsetWidth})`);
      return true;
    }
    function dock() {
      if (motion.matches || !align()) return done();
      flight?.addEventListener('transitionend', onLanding);
      setStage('leaving');
      window.addEventListener('resize', align);
      // Fallback if the transition is interrupted.
      exit = window.setTimeout(done, 1200);
    }
    // The CSS timeline may already be underway when React hydrates.
    const elapsed = Number(flight?.closest('.preloader')?.getAnimations()[0]?.currentTime ?? 0);
    const start = window.setTimeout(dock, motion.matches ? 0 : Math.max(0,2050-elapsed));
    return () => {
      flight?.removeEventListener('transitionend', onLanding);
      window.removeEventListener('resize', align);
      clearTimeout(start);
      clearTimeout(exit);
    };
  }, [onDone]);

  if (stage === 'done') return null;
  return <div className="preloader" data-stage={stage} aria-label="Loading portfolio" role="group">
    <IntroSound/>
    <div ref={mark} className="loader-flight">
      <svg className="loader-mark" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
        <defs>
          <linearGradient id="loader-ink" x1="0" y1="0" x2="1" y2=".5">
            <stop stopColor="#94ffe3"/><stop offset=".5" stopColor="#55e6d4"/><stop offset="1" stopColor="#79baff"/>
          </linearGradient>
          <linearGradient id="loader-rim" x2=".8" y2="1">
            <stop stopColor="#65eed2" stopOpacity=".8"/><stop offset=".55" stopColor="#417583" stopOpacity=".3"/><stop offset="1" stopColor="#76b5ff" stopOpacity=".65"/>
          </linearGradient>
          <radialGradient id="loader-tile" cx="0" cy="0" r="1.3">
            <stop stopColor="#143e42"/><stop offset=".68" stopColor="#0d1d28"/><stop offset="1" stopColor="#13263b"/>
          </radialGradient>
        </defs>
        <rect className="loader-tile" x="1" y="1" width="62" height="62" rx="17" fill="url(#loader-tile)" stroke="url(#loader-rim)" strokeWidth="1.6"/>
        <g fill="url(#loader-ink)">
          <path className="loader-a" fillRule="evenodd" d="M8 47 23 16h5l15 31h-7l-3-6.5H21l2.6-5.5h6.8l-5-10.5L15 47Z"/>
          <g className="loader-t"><path d="M32 16h24l-3 6H35Z" fill="#7edcf1"/>
          <path d="M42 22h6v25l-6-12.5Z" fill="#79baff"/></g>
        </g>
      </svg>
    </div>
    <div className="eyebrow">Ansh Tripathi</div>
  </div>;
}
