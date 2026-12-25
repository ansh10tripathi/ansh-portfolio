import { Github, Linkedin, Mail, ArrowUpRight } from 'lucide-react';
import { PERSONAL, NAV_ITEMS } from '@/lib/constants';

const SOCIALS = [
  { href: PERSONAL.github,            icon: Github,   label: 'GitHub'   },
  { href: PERSONAL.linkedin,          icon: Linkedin, label: 'LinkedIn' },
  { href: `mailto:${PERSONAL.email}`, icon: Mail,     label: 'Email'    },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <svg aria-hidden="true" className="footer-wave" viewBox="0 0 600 180" fill="none" stroke="currentColor">
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            style={{ animationDelay: `${-i * 0.28}s` }}
            d={`M0 ${10+i*7} C180 ${240-i*6} 320 ${-120+i*13} 600 165`}
          />
        ))}
      </svg>
      <div className="frame relative">
        <div className="footer-links">
          <div className="footer-brand">
            <a href="#hero" className="inline-flex items-center gap-3">
              <span className="at-mark" aria-hidden="true" />
              <span className="font-syne font-bold text-lg">Ansh Tripathi</span>
            </a>
            <p className="mt-3 max-w-xs text-sm leading-relaxed">
              I build machine learning tools, real-time systems and web apps.
            </p>
          </div>
          <div>
            <h2 className="eyebrow">Explore</h2>
            <ul className="footer-nav">
              {NAV_ITEMS.map(({ href, label }) => (
                <li key={href}><a href={href}>{label}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow">Connect</h2>
            {SOCIALS.map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                <Icon size={15} aria-hidden="true" />
                {label}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="footer-credit flex flex-col sm:flex-row justify-between gap-1 text-xs">
          <span>&copy; {new Date().getFullYear()} Ansh Tripathi</span>
          <span>Open source &middot; MIT License</span>
        </div>
      </div>
    </footer>
  );
}
