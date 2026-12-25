/** TypeScript interfaces for the portfolio */

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  github: string;
  category: string;
  highlight: string;
  date: string;
  badge: string;
  color: string;
  icon: string;
  live?: string;
}

export interface Skill {
  name: string;
  level: number;
  icon: string;
}

export interface SkillCategory {
  languages: Skill[];
  ml: Skill[];
  web: Skill[];
  tools: Skill[];
}

export interface Achievement {
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface Certification {
  title: string;
  issuer: string;
  duration: string;
  icon: string;
  color: string;
}

export interface Activity {
  role: string;
  description: string;
  year: string;
  type: string;
}

export interface GitHubStats {
  publicRepos:number;
  starred:number;
  followers:number;
  following:number;
  calendar:{date:string; level:number; count:number}[];
  repos:{name:string; description:string; html_url:string; language?:string; stargazers_count:number; forks_count:number}[];
}

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface TimelineEntry {
  year: string;
  title: string;
  subtitle?: string;
  org: string;
  date: string;
  type: 'Education' | 'Project' | 'Achievement' | 'Certification' | 'Activity' | 'Competition';
  description: string;
  icon: string;
  color: string;
}
