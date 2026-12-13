import { useEffect, useState } from 'react';
import { NAV_ITEMS, PERSONAL_DETAILS } from '../data/portfolioData';

interface NavbarProps {
  activeSection: string;
  introComplete: boolean;
}

export function Navbar({ activeSection, introComplete }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`site-header ${scrolled ? 'site-header--scrolled' : ''} ${
          introComplete ? 'site-header--visible' : ''
        }`}
      >
        <div className="container-editorial site-header__inner">
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, 'home')}
            className="site-brand"
            aria-label={`${PERSONAL_DETAILS.name} — Home`}
          >
            <span className="site-brand__mark">HD</span>
            <span className="site-brand__name">{PERSONAL_DETAILS.name}</span>
          </a>

          <nav className="site-nav" aria-label="Primary navigation">
            <ul className="site-nav__list">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleNavClick(e, item.id)}
                      className={`site-nav__link ${isActive ? 'site-nav__link--active' : ''}`}
                      aria-current={isActive ? 'location' : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className={`hamburger-line ${mobileOpen ? 'hamburger-line--top-open' : ''}`} />
            <span
              className={`hamburger-line ${mobileOpen ? 'hamburger-line--bottom-open' : ''}`}
            />
          </button>
        </div>
      </header>

      {/* Sibling full-screen mobile drawer (outside transformed header containing block) */}
      <div
        id="mobile-navigation-drawer"
        className={`mobile-drawer ${mobileOpen ? 'mobile-drawer--open' : ''}`}
        aria-hidden={!mobileOpen}
      >
        <div className="container-editorial mobile-drawer__inner">
          <p className="eyebrow">Navigation</p>
          <ul className="mobile-drawer__list">
            {NAV_ITEMS.map((item, index) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`mobile-drawer__link ${
                      isActive ? 'mobile-drawer__link--active' : ''
                    }`}
                  >
                    <span className="mobile-drawer__index">0{index + 1}</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mobile-drawer__footer">
            <a href={`mailto:${PERSONAL_DETAILS.email}`} tabIndex={mobileOpen ? 0 : -1}>
              {PERSONAL_DETAILS.email}
            </a>
            <span>{PERSONAL_DETAILS.location}</span>
          </div>
        </div>
      </div>
    </>
  );
}
