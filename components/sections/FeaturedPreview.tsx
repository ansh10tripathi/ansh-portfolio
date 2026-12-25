import { FileText, Wallet, Search, Star } from 'lucide-react';

export function FeaturedPreview({spending}:{spending:boolean}) {
  return <div className="featured-art">
    <span className="featured-label"><Star size={13} fill="currentColor"/> Featured</span>
    <svg className="diagram" viewBox="0 0 520 220" aria-hidden="true">
      {spending ? <>
        <g transform="translate(177 119)">
          {[['42 58',0,1],['29 71',-44,.66],['23 77',-75,.35]].map(([dash,offset,opacity])=>
            <circle key={dash} r="63" fill="none" stroke="currentColor" strokeWidth="17" pathLength="100"
              strokeDasharray={dash} strokeDashoffset={offset} opacity={opacity} transform="rotate(-90)"/>)}
          <Wallet x="-18" y="-18" width="36" height="36"/>
        </g>
        {[98,63,81].map((width,i)=><g key={width} transform={'translate(286 '+(74+i*40)+')'}>
          <circle cx="5" r="5" fill="currentColor" opacity={1-i*.32}/>
          <rect x="23" y="-5" width="112" height="10" rx="5" fill="currentColor" opacity=".12"/>
          <rect x="23" y="-5" width={width} height="10" rx="5" fill="currentColor" opacity={1-i*.32}/>
        </g>)}
      </> : <>
        {[0,1,2].map(i=><g key={i} transform={'translate(94 '+(39+i*55)+')'}>
          <rect width="120" height="43" rx="9" fill="currentColor" fillOpacity=".07" stroke="currentColor" strokeOpacity=".45"/>
          <FileText x="9" y="10" width="22" height="22"/>
          <path d="M42 16h62M42 27h44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" opacity=".65"/>
          <path d={'M120 21 C188 21 170 '+(76-i*55)+' 233 '+(76-i*55)} fill="none" stroke="currentColor" strokeDasharray="5 4"/>
        </g>)}
        <circle cx="376" cy="115" r="50" fill="currentColor" fillOpacity=".1" stroke="currentColor"/>
        <Search x="355" y="94" width="42" height="42"/>
      </>}
    </svg>
  </div>;
}
