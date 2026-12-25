import { SectionReveal } from '@/components/ui/SectionReveal';
import { Chat } from '@/components/Chat';
import { anxoMode } from '@/lib/anxo-config';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/sections/Hero';
import { Projects } from '@/components/sections/Projects';
import { About } from '@/components/sections/About';
import { Skills } from '@/components/sections/Skills';
import { GitHubStats } from '@/components/sections/GitHubStats';
import { Contact } from '@/components/sections/Contact';

export default function Home() {
  const mode = anxoMode();
  return <>
    <Navbar />
    <main id="main-content">
      <Hero />
      <Projects />
      <About />
      <Skills />
      <GitHubStats />
      <Contact />
    </main>
    <Footer />
    <SectionReveal />
    <Chat mode={mode === 'gateway' ? 'hosted' : mode} />
  </>;
}
