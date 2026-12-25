import type { GitHubStats } from '@/types';
import { PERSONAL } from './constants';

const profile = PERSONAL.github;
const login = new URL(profile).pathname.slice(1);

async function readPage(url: string) {
  const response = await fetch(url, {
    headers: { 'Accept-Language': 'en-US' },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('GitHub returned ' + response.status);
  return response.text();
}

function plain(html: string) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    .replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"');
}

async function calendar() {
  const html = await readPage('https://github.com/users/' + login + '/contributions');
  const counts = new Map<string, number>();
  for (const tip of html.match(/<tool-tip\b[^>]*>[^<]+/g) ?? []) {
    const id = tip.match(/for="(contribution-day-[^"]+)"/)?.[1];
    const count = plain(tip).match(/^(No|[\d,]+) contributions?\b/)?.[1];
    if (id && count) counts.set(id, count === 'No' ? 0 : Number(count.replaceAll(',', '')));
  }
  const cells = html.match(/<td\b[^>]*data-date="[\d-]+"[^>]*>/g) ?? [];
  const days = cells.flatMap(cell => {
    const date = cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const level = cell.match(/data-level="([0-4])"/)?.[1];
    const count = counts.get(cell.match(/\bid="([^"]+)"/)?.[1] ?? '');
    return date && level && count !== undefined ? [{date,level:Number(level),count}] : [];
  }).sort((a,b)=>a.date.localeCompare(b.date));
  const total = plain(html).match(/([\d,]+) contributions? in the last year/)?.[1];
  if (!total || days.length !== cells.length ||
      days.reduce((sum,d)=>sum+d.count,0) !== Number(total.replaceAll(',', ''))) return [];
  return days;
}

// Use the public profile's own totals, including its Stars tab (outgoing stars).
export async function fetchGitHubStats(): Promise<GitHubStats> {
  const [html, days] = await Promise.all([
    readPage(profile + '?tab=repositories'), calendar().catch(()=>[])
  ]);
  const text = plain(html);
  function metric(pattern: RegExp) {
    const value = text.match(pattern)?.[1];
    if (!value) throw new Error('Missing GitHub profile metric');
    return Number(value.replaceAll(',', ''));
  }
  const repos = html.split('</li>').flatMap(item => {
    const name = item.match(/itemprop="name codeRepository"[^>]*>\s*([\w.-]+)\s*<\/a>/)?.[1];
    if (!name) return [];
    const description = plain(item.match(/itemprop="description"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
    const language = item.match(/itemprop="programmingLanguage">([^<]+)/)?.[1];
    const count = (icon:string) => {
      const block = item.split('octicon-' + icon + '"')[1]?.split('</a>')[0];
      return block ? Number(block.split('</svg>')[1]?.trim().replaceAll(',', '')) || 0 : 0;
    };
    return [{name,description,language,html_url:profile+'/'+name,
      stargazers_count:count('star'), forks_count:count('repo-forked')}];
  }).slice(0,6);
  return {
    publicRepos:metric(/\bRepositories ([\d,]+)\b/),
    starred:metric(/\bStars ([\d,]+)\b/),
    followers:metric(/\b([\d,]+) followers?\b/),
    following:metric(/\b([\d,]+) following\b/),
    repos, calendar:days
  };
}
