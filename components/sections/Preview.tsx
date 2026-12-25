export function Preview({id}:{id:string}) {
  return <svg className="diagram" viewBox="0 0 360 130" aria-hidden="true">
    {id==='solubility' ? <>
      <path d="M60 16V110H305M69 101L291 23" fill="none" stroke="currentColor" opacity=".55"/>
      {Array.from({length:48},(_,i)=><circle key={i} cx={74+i*4.6} cy={98-i*1.52+Math.sin(i*25.8)*12+Math.cos(i*8)*9} r="3" fill="currentColor" opacity=".7"/>)}
    </> : id==='bidwise' ? <>
      {[38,54,30,47,68,58,80,65,56,76,94].map((h,i)=><rect key={i} x={64+i*22} y={113-h} width="13" height={h} rx="3" fill="currentColor" opacity={h===94?1:.4}/>)}
      <path d="M48 33H312" stroke="currentColor" strokeDasharray="4 4"/>
    </> : ['To do','Doing','Done'].map((label,i)=><g key={label} transform={'translate('+(40+96*i)+' 0)'}>
      <text y="30" fontSize="12" fill="currentColor">{label}</text>
      {Array.from({length:3-i},(_,j)=><g key={j}>
        <rect y={40+j*25} width="86" height="20" rx="4" fill="currentColor" opacity=".16"/>
        <rect x="7" y={48+j*25} width={54-j*11} height="4" rx="2" fill="currentColor" opacity=".8"/>
      </g>)}
    </g>)}
  </svg>;
}
