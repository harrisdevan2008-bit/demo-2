import { useEffect, useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OpeningSequence } from './components/OpeningSequence';
import { PortfolioSections } from './components/Sections';
import { NAV_ITEMS } from './data/portfolioData';

export function App() {
  const [introComplete, setIntroComplete] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const trackedIds = [
      ...NAV_ITEMS.map((n) => n.id),
      'my-projects',
    ];

    const elements = trackedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = visible[0].target.id;
          // Map unified projects section cleanly while keeping nav items highlighted accurately
          if (id === 'my-projects') {
            setActiveSection('web-development');
          } else {
            setActiveSection(id);
          }
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {!introComplete && <OpeningSequence onComplete={() => setIntroComplete(true)} />}

      <Navbar activeSection={activeSection} introComplete={introComplete} />

      <main className="main-stage">
        <HeroSection introComplete={introComplete} />
        <PortfolioSections />
      </main>
    </>
  );
}

export default App;
