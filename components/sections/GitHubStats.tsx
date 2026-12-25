'use client';
import { useEffect, useState } from 'react';
import { Github, ArrowUpRight, Star, GitFork } from 'lucide-react';
import { PERSONAL } from '@/lib/constants';
import type { GitHubStats as Stats } from '@/types';

const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const activityColor = (level: number) => ({
  background: level ? 'var(--accent-cyan)' : 'var(--line)',
  opacity: level ? level / 4 : 1,
});

export function GitHubStats(){
  const [expanded,setExpanded]=useState(false);
  const [stats,setStats]=useState<Stats|null>();
  useEffect(()=>{
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetch('/api/github',{signal:controller.signal})
        .then(res=>res.ok ? res.json() : null)
        .then(setStats)
        .catch(()=>{ if (!controller.signal.aborted) setStats(null); });
    },{rootMargin:'1400px 0px'});
    observer.observe(document.getElementById('github')!);
    return ()=>{observer.disconnect();controller.abort()};
  },[]);
  const days=stats?.calendar;
  return <section id="github" className="band"><div className="frame">
    <p className="eyebrow">04 / GitHub</p>
    <div className="flex items-center flex-wrap justify-between gap-4 mb-8">
      <h2>@ansh10tripathi</h2>
      <a className="action" href={PERSONAL.github}><Github size={18}/>Explore GitHub <ArrowUpRight size={16}/></a>
    </div>
    {stats ? <>
      <div className="numbers">
        <div><strong>{stats.publicRepos}</strong>Public repos</div>
        <div><strong>{stats.starred}</strong>Starred repos</div>
        <div><strong>{stats.following}</strong>Following</div>
        <div><strong>{stats.followers}</strong>Followers</div>
      </div>
      {days?.length ? <figure className="calendar">
        <figcaption>{days.reduce((sum,d)=>sum+d.count,0)} contributions · {days.filter(d=>d.level>0).length} active days
          <small>{formatDate.format(new Date(days[0].date))} — {formatDate.format(new Date(days[days.length-1].date))}</small>
        </figcaption>
        <div className="heatmap" role="img" aria-label="Daily GitHub contributions. Brighter squares indicate more activity.">
          {days.map(({date,level,count},i)=><i key={date} title={date+': '+count+' contributions'}
            style={{gridRow:i===0?new Date(date).getUTCDay()+1:undefined,
              ...activityColor(level)}}/>)}
        </div>
        <div className="activity-key" aria-hidden="true">
          Less {[0,1,2,3,4].map(level=><i key={level} style={activityColor(level)}/>)} More
        </div>
      </figure> : <a href={PERSONAL.github}>View contribution history on GitHub ↗</a>}
      {stats.repos.length > 0 && <h3>Recently updated repositories</h3>}
      <div className="repos" id="recent-repos" data-expanded={expanded}>{stats.repos.map(repo=><a key={repo.name} href={repo.html_url}>
        <strong>{repo.name} ↗</strong>
        <p>{repo.description}</p>
        <small className="flex gap-2 items-center">{repo.language}<Star size={14}/>{repo.stargazers_count}<GitFork size={14}/>{repo.forks_count}</small>
      </a>)}</div>
      {stats.repos.length > 3 && <button className="action repo-toggle" aria-expanded={expanded}
        aria-controls="recent-repos" onClick={()=>{
          if (expanded) document.getElementById('recent-repos')?.scrollIntoView();
          setExpanded(!expanded);
        }}>{expanded ? 'Show fewer repositories' : `Show ${stats.repos.length-3} more repositories`}</button>}
    </> : <p role="status" className={stats===undefined?'activity-loading':''}>{stats===null?'Live stats unavailable. Visit GitHub for recent activity.':'Loading public activity…'}</p>}
  </div></section>;
}
