'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { TerminalText } from '@/components/ui/TerminalText';
import { CounterAnim } from '@/components/ui/CounterAnim';
import InteractiveBlurReveal from '@/components/ui/InteractiveBlurReveal';
import { slideLeft, slideRight } from '@/lib/animations';
import { PERSONAL } from '@/lib/constants';

const STATS = [
  { value: 10, suffix: '+', label: 'Public GitHub Repos' },
  { value: 7.4, suffix: '', label: 'Current CGPA', decimals: 1 },
  { value: 5, suffix: '+', label: 'Projects Shipped' },
  { value: 4, suffix: '', label: 'Hackathons Entered' },
];

const INTERESTS = [
  { icon: '🤖', label: 'Machine Learning' },
  { icon: '⚙️', label: 'Systems Programming' },
  { icon: '🌐', label: 'Web Development' },
  { icon: '📊', label: 'Data Science' },
  { icon: '🔬', label: 'Research' },
  { icon: '🏃', label: 'Athletics' },
];

export function About() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <section id="about" className="section-padding relative overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-16 items-center">

          {/* Left — 3/5 */}
          <motion.div
            variants={slideLeft}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            className="lg:col-span-3 order-2 lg:order-1"
          >
            <p className="section-label mb-2 sm:mb-3">&lt; About Me /&gt;</p>
            <h2 className="font-syne font-bold text-2xl sm:text-3xl lg:text-5xl mb-4 sm:mb-6" style={{ color: 'var(--text-primary)' }}>
              The Mind Behind{' '}
              <span className="gradient-text">the Machine</span>
            </h2>

            <div className="space-y-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <p>
                I&apos;m <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Ansh Tripathi</span>, a B.Tech CSE (AI/ML) student at Lovely Professional University with a deep passion for building systems that think. I work at the intersection of machine learning algorithms, real-time computing, and modern web engineering.
              </p>
              <p>
                Currently pursuing my degree with a{' '}
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 500, textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                  LPUNEST Category 1 Scholarship
                </span>{' '}
                (top merit tier, 30% tuition waiver), I focus on translating complex ML concepts into production-grade software — from bio-inspired optimization algorithms to real-time bidding engines.
              </p>
              <p>
                Beyond code, I&apos;m a{' '}
                <span style={{ color: 'var(--accent-emerald)', fontWeight: 500, textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                  district-level athlete
                </span>{' '}
                — competing in Shot Put, Javelin, Volleyball, and Football. I believe the same discipline that wins on the field drives engineering excellence.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mt-6 sm:mt-8">
              {STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl p-3 sm:p-4 text-center"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
                >
                  <div className="font-syne font-bold text-xl sm:text-2xl" style={{ color: 'var(--accent-cyan)' }}>
                    <CounterAnim target={stat.value} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
                  </div>
                  <div className="text-[10px] sm:text-xs mt-1 font-outfit" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — 2/5 */}
          <motion.div
            variants={slideRight}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            className="lg:col-span-2 space-y-4 order-1 lg:order-2"
          >
            <TerminalText />

            {/* Interactive WebGL Blur Reveal Card */}
            <div className="relative w-full h-[180px] sm:h-[200px] rounded-xl overflow-hidden border border-[var(--border-card)] shadow-xl group">
              <InteractiveBlurReveal
                baseTextureSrc="/images/og-image.jpg"
                mouseRadius={0.22}
                blurStrength={14.0}
                vignetteStrength={0.5}
                grainOpacity={0.06}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-end pointer-events-none">
                  <span className="text-[10px] uppercase tracking-widest font-mono text-[var(--accent-cyan)] font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-cyan)] animate-pulse" />
                    Interactive WebGL Canvas
                  </span>
                  <h4 className="text-sm font-syne font-bold text-white mt-0.5">
                    Neural Vision Shader
                  </h4>
                  <p className="text-[11px] font-outfit text-gray-300">
                    Hover cursor across the frosted glass to reveal underlying imagery
                  </p>
                </div>
              </InteractiveBlurReveal>
            </div>

            {/* Interest chips */}
            <div className="flex flex-wrap gap-2 mt-4">
              {INTERESTS.map((item) => (
                <motion.span
                  key={item.label}
                  whileHover={{ scale: 1.05, borderColor: 'var(--border-accent)' }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-outfit transition-all duration-200"
                  style={{
                    background: 'var(--bg-glass)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </motion.span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
