import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PERSONAL_DETAILS } from '../data/portfolioData';
import { ParticlePortrait, PROFILE_IMAGE } from './ParticlePortrait';

interface HeroSectionProps {
  introComplete: boolean;
}

export function HeroSection({ introComplete }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const textColRef = useRef<HTMLDivElement | null>(null);
  const portraitColRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!introComplete) return;
    const textCol = textColRef.current;
    if (!textCol) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const items = textCol.querySelectorAll('.hero-reveal');
      gsap.fromTo(
        items,
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, textColRef);

    return () => ctx.revert();
  }, [introComplete]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="home" ref={heroRef} className="hero-section" aria-label="Introduction">
      <div className="container-editorial hero-grid">
        {/* Left editorial typography column */}
        <div ref={textColRef} className="hero-content">
          <div className="hero-meta-row hero-reveal">
            <span className="eyebrow">{PERSONAL_DETAILS.role}</span>
            <span className="hero-meta-divider" aria-hidden="true" />
            <span className="eyebrow">{PERSONAL_DETAILS.location}</span>
          </div>

          <h1 className="display-heading hero-title hero-reveal">
            <span className="hero-title__line">HARRIS</span>
            <span className="hero-title__line hero-title__line--muted">DEVAN G J</span>
          </h1>

          <div className="hero-academic hero-reveal">
            <span>{PERSONAL_DETAILS.branch}</span>
            <span className="hero-dot" aria-hidden="true">
              /
            </span>
            <span>{PERSONAL_DETAILS.college}</span>
            <span className="hero-dot" aria-hidden="true">
              /
            </span>
            <span>{PERSONAL_DETAILS.year}</span>
          </div>

          <p className="hero-intro hero-reveal">{PERSONAL_DETAILS.heroIntroPlaceholder}</p>

          <div className="hero-actions hero-reveal">
            <button
              type="button"
              onClick={() => scrollToSection('my-projects')}
              className="editorial-btn editorial-btn--primary"
            >
              <span>Explore Projects</span>
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="editorial-btn"
            >
              <span>Get in Touch</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('my-story')}
              className="editorial-btn editorial-btn--ghost"
            >
              <span>My Story</span>
            </button>
          </div>
        </div>

        {/* Right particle-to-portrait showcase */}
        <div ref={portraitColRef} className="hero-portrait-col">
          <ParticlePortrait
            src={PROFILE_IMAGE}
            alt={`Formal portrait of ${PERSONAL_DETAILS.name}`}
            active={introComplete}
          />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className={`hero-scroll-cue ${introComplete ? 'hero-scroll-cue--visible' : ''}`}>
        <span className="eyebrow">Scroll to explore</span>
        <span className="hero-scroll-line" aria-hidden="true" />
      </div>
    </section>
  );
}
