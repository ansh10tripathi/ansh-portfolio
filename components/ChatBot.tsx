import { useId } from 'react';

export function ChatBot() {
  const id = useId().replaceAll(':','');
  const shell = 'url(#shell'+id+')';
  const light = 'url(#light'+id+')';
  return <svg className="chat-bot" viewBox="0 0 96 100" aria-hidden="true">
    <defs>
      <linearGradient id={'shell'+id} x2=".4" y2="1">
        <stop stopColor="#fff"/><stop offset=".58" stopColor="#d8f8fa"/><stop offset="1" stopColor="#75a7c2"/>
      </linearGradient>
      <linearGradient id={'light'+id} x2="1" y2=".5">
        <stop stopColor="#9bffe2"/><stop offset="1" stopColor="#51bfff"/>
      </linearGradient>
    </defs>
    <ellipse className="bot-shadow" cx="48" cy="95" rx="18" ry="2.5" fill="var(--accent-cyan)" opacity=".32"/>
    <g className="bot-float" stroke="#102d40" strokeWidth="2.4" strokeLinejoin="round">
      <path fill={shell} d="M30 61Q48 53 66 61L61 81Q48 94 35 81Z"/>
      <path fill="#103146" d="M38 67h20l-3 10H41Z"/>
      <path d="M44 72h8" stroke="#67ffdc" strokeWidth="3" strokeLinecap="round"/>
      <rect x="65" y="63" width="12" height="20" rx="6" transform="rotate(-24 71 73)" fill={shell}/>
      <g className="bot-arm"><rect x="19" y="63" width="12" height="20" rx="6" transform="rotate(24 25 73)" fill={shell}/></g>
      <g className="bot-head">
        <path d="M48 24V12" strokeWidth="4"/>
        <circle cx="48" cy="11" r="5" fill={light}/>
        <rect x="8" y="33" width="80" height="20" rx="8" fill={light}/>
        <rect x="14" y="19" width="68" height="45" rx="20" fill={shell}/>
        <rect x="21" y="26" width="54" height="31" rx="14" fill="#071c2a"/>
        <path d="M29 32q4-3 13-3" stroke="#34556a" strokeLinecap="round"/>
        <g className="bot-eyes" fill="#78ffdf" stroke="none">
          <rect x="31" y="35" width="7" height="12" rx="3.5"/>
          <rect x="58" y="35" width="7" height="12" rx="3.5"/>
        </g>
        <path d="M44 46q4 5 8 0" fill="none" stroke="#78ffdf" strokeLinecap="round"/>
      </g>
    </g>
  </svg>;
}
