'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Download } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { NAV_ITEMS } from '@/lib/constants';

export function Navbar() {
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => setMobileOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        trigger.current?.focus();
      }
    };
    desktop.addEventListener('change', close);
    document.addEventListener('keydown', onKey);
    return () => {
      desktop.removeEventListener('change', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.replace('#', ''));
    const obs = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); }); },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const scrollTo = (href: string) => {
    document.getElementById(href.replace('#', ''))?.scrollIntoView({ behavior: 'auto' });
    setMobileOpen(false);
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="site-nav fixed top-0 left-0 right-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Logo */}
            <button onClick={() => scrollTo('#hero')} className="relative group" aria-label="Scroll to top">
              <span className="at-mark" aria-hidden="true" />
            </button>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.href.replace('#', '');
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    className="nav-link relative px-3 py-2 text-sm font-outfit font-medium transition-colors duration-200"
                    style={{ color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}
                  >
                    {item.label}
                    <span
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full transition-opacity duration-300"
                      style={{ background: 'var(--accent-cyan)', opacity: isActive ? 1 : 0 }}
                    />
                  </a>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <a
                href="/resume/Ansh_Tripathi_Resume.pdf"
                download
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-outfit font-medium transition-[box-shadow] duration-300"
                style={{
                  background: 'var(--grad-btn-primary)',
                  color: 'var(--text-inverse)',
                }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--glow-btn)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
              >
                <Download size={14} />
                Download Resume
              </a>

              <button
                ref={trigger}
                aria-expanded={mobileOpen}
                aria-controls={mobileOpen ? 'mobile-navigation' : undefined}
                className="lg:hidden w-11 h-11 flex items-center justify-center rounded-lg"
                style={{ border: '1px solid var(--border-subtle)', background: 'var(--bg-glass)', color: 'var(--text-primary)' }}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 overflow-y-auto overscroll-contain lg:hidden"
            style={{ background: 'var(--bg-nav)', backdropFilter: 'blur(20px)' }}
          >
            <div className="flex flex-col items-center justify-start min-h-full gap-4 px-6 pt-20 pb-8">
              {NAV_ITEMS.map((item, i) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  aria-current={activeSection === item.href.slice(1) ? 'location' : undefined}
                  initial={{ opacity: 0, x: -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  onClick={() => setMobileOpen(false)}
                  className="text-2xl sm:text-3xl font-syne font-bold transition-colors duration-200"
                  style={{ color: activeSection === item.href.replace('#', '') ? 'var(--accent-cyan)' : 'var(--text-primary)' }}
                >
                  {item.label}
                </motion.a>
              ))}
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: NAV_ITEMS.length * 0.07 }}
                href="/resume/Ansh_Tripathi_Resume.pdf"
                download
                className="mt-2 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-outfit font-medium"
                style={{
                  background: 'var(--grad-btn-primary)',
                  color: 'var(--text-inverse)',
                }}
                onClick={() => setMobileOpen(false)}
              >
                <Download size={15} />
                Download Resume
              </motion.a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
