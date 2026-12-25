'use client';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  useEffect(() => {
    if (!resolvedTheme) return;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content', resolvedTheme === 'dark' ? '#080d12' : '#f7fafc'
    );
  }, [resolvedTheme]);
  return <button className="theme-switch" aria-label="Toggle light and dark mode"
    onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
    <Sun size={19}/><Moon size={19}/>
  </button>;
}
