import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ALL_PROJECTS,
  APP_PROJECTS,
  CATEGORY_PLACEHOLDER_SLOTS,
  GRAPHIC_PROJECTS,
  PERSONAL_DETAILS,
  type ProjectCategory,
  type ProjectItem,
  UIUX_PROJECTS,
  WEB_PROJECTS,
} from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: 'Web Development',
  app: 'App Development',
  uiux: 'UI/UX Design',
  graphic: 'Graphic Design',
};

function SectionHeader({
  headingId,
  index,
  eyebrow,
  title,
  subtitle,
}: {
  headingId: string;
  index: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="section-header js-reveal">
      <div className="section-header__meta">
        <span className="section-index">{index}</span>
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <div className="section-header__main">
        <h2 id={headingId} className="display-heading section-title">
          {title}
        </h2>
        <p className="section-subtitle">{subtitle}</p>
      </div>
    </div>
  );
}

function ProjectActionLinks({ project }: { project: ProjectItem }) {
  return (
    <div className="project-links">
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="project-link"
        >
          Live Site ↗
        </a>
      )}
      {project.prototypeUrl && (
        <a
          href={project.prototypeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="project-link"
        >
          Figma Prototype ↗
        </a>
      )}
      {project.repoUrl && (
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="project-link"
        >
          Source ↗
        </a>
      )}
    </div>
  );
}

export function PortfolioSections() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [projectFilter, setProjectFilter] = useState<'all' | ProjectCategory>('all');
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formSubject, setFormSubject] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formStatus, setFormStatus] = useState<'idle' | 'error' | 'submitted'>('idle');
  const [formFeedback, setFormFeedback] = useState('');

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return ALL_PROJECTS;
    return ALL_PROJECTS.filter((p) => p.category === projectFilter);
  }, [projectFilter]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Scroll-triggered reveals
      gsap.utils.toArray<HTMLElement>('.js-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Subtle vertical parallax on editorial visual frames
      gsap.utils.toArray<HTMLElement>('.js-parallax').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 18 },
          {
            y: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });
    }, root);

    const refreshTriggers = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refreshTriggers).catch(() => {});
    window.addEventListener('load', refreshTriggers);

    return () => {
      window.removeEventListener('load', refreshTriggers);
      ctx.revert();
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL_DETAILS.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const trimmedEmail = formEmail.trim();
    const trimmedMessage = formMessage.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setFormStatus('error');
      setFormFeedback('Please complete your name, email address, and message.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!emailValid) {
      setFormStatus('error');
      setFormFeedback('Please enter a valid email address.');
      return;
    }

    const subject = encodeURIComponent(
      formSubject.trim() || `Portfolio Inquiry from ${trimmedName}`
    );
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMessage}`
    );

    window.location.href = `mailto:${PERSONAL_DETAILS.email}?subject=${subject}&body=${body}`;
    setFormStatus('submitted');
    setFormFeedback(
      `Mail draft prepared for ${PERSONAL_DETAILS.email}. If your mail client did not open, copy the email address on the left.`
    );
  };

  return (
    <div ref={containerRef}>
      {/* 2) MY STORY: Introduction & Education */}
      <section id="my-story" className="section-shell" aria-labelledby="heading-my-story">
        <div className="container-editorial">
          <SectionHeader
            headingId="heading-my-story"
            index="01"
            eyebrow="Biography & Academic Foundation"
            title="MY STORY"
            subtitle="Introduction, academic background, and foundational technical stack."
          />

          <div className="story-layout">
            {/* Sticky Left Dossier */}
            <aside className="story-dossier js-reveal">
              <div className="dossier-block">
                <span className="eyebrow">Education</span>
                <dl className="dossier-list">
                  <div className="dossier-row">
                    <dt>Institution</dt>
                    <dd>{PERSONAL_DETAILS.college}</dd>
                  </div>
                  <div className="dossier-row">
                    <dt>Branch</dt>
                    <dd>{PERSONAL_DETAILS.branch}</dd>
                  </div>
                  <div className="dossier-row">
                    <dt>Academic Year</dt>
                    <dd>{PERSONAL_DETAILS.year}</dd>
                  </div>
                  <div className="dossier-row">
                    <dt>Location</dt>
                    <dd>{PERSONAL_DETAILS.location}</dd>
                  </div>
                </dl>
              </div>

              <div className="dossier-block">
                <span className="eyebrow">Core Technical Stack</span>
                <ul className="skills-ledger" aria-label="Technical skills">
                  {PERSONAL_DETAILS.skills.map((skill, idx) => (
                    <li key={skill} className="skills-ledger__item">
                      <span className="skills-ledger__num">0{idx + 1}</span>
                      <span className="skills-ledger__name">{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Right Editorial Narrative */}
            <div className="story-narrative">
              {PERSONAL_DETAILS.storyParagraphs.map((paragraph, idx) => (
                <article key={idx} className="story-chapter js-reveal">
                  <span className="eyebrow">Chapter 0{idx + 1}</span>
                  <p className="story-paragraph">{paragraph}</p>
                </article>
              ))}

              <div className="story-note js-reveal">
                <span className="eyebrow">Editing Note</span>
                <p>
                  Narrative blocks and project slots across this site are bound to{' '}
                  <code>src/data/portfolioData.ts</code> so all personal entries can be updated
                  from a single file.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3) WEB DEVELOPMENT: Asymmetric Editorial Showcase */}
      <section
        id="web-development"
        className="section-shell"
        aria-labelledby="heading-web-development"
      >
        <div className="container-editorial">
          <SectionHeader
            headingId="heading-web-development"
            index="02"
            eyebrow="Frontend & Full-Stack Craft"
            title="WEB DEVELOPMENT"
            subtitle="Responsive websites, interactive web applications, and semantic markup."
          />

          <div className="web-showcase">
            {WEB_PROJECTS.length > 0
              ? WEB_PROJECTS.map((project, idx) => (
                  <article key={project.id} className="web-feature js-reveal">
                    <div className="web-feature__viewport js-parallax">
                      <div className="viewport-chrome">
                        <span />
                        <span />
                        <span />
                      </div>
                      <div className="viewport-canvas">
                        <span className="eyebrow">{project.year}</span>
                        <h3 className="web-feature__title">{project.title}</h3>
                      </div>
                    </div>
                    <div className="web-feature__details">
                      <span className="eyebrow">0{idx + 1} / Web</span>
                      <h3>{project.title}</h3>
                      <p>{project.summary}</p>
                      <ul className="stack-tags">
                        {project.stack.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                      <ProjectActionLinks project={project} />
                    </div>
                  </article>
                ))
              : CATEGORY_PLACEHOLDER_SLOTS.web.map((slot, idx) => (
                  <article
                    key={slot.slotCode}
                    className={`web-feature ${idx % 2 === 1 ? 'web-feature--reverse' : ''} js-reveal`}
                  >
                    <div className="web-feature__viewport js-parallax">
                      <div className="viewport-chrome">
                        <span />
                        <span />
                        <span />
                      </div>
                      <div className="viewport-canvas viewport-canvas--placeholder">
                        <span className="eyebrow">{slot.slotCode}</span>
                        <span className="placeholder-crosshair" aria-hidden="true">
                          16 : 10 VIEWPORT SLOT
                        </span>
                      </div>
                    </div>
                    <div className="web-feature__details">
                      <span className="eyebrow">{slot.metaPlaceholder}</span>
                      <h3 className="placeholder-title">{slot.titlePlaceholder}</h3>
                      <p className="placeholder-copy">{slot.descriptionPlaceholder}</p>
                    </div>
                  </article>
                ))}
          </div>
        </div>
      </section>

      {/* 4) APP DEVELOPMENT: System Architecture & Application Layout */}
      <section
        id="app-development"
        className="section-shell"
        aria-labelledby="heading-app-development"
      >
        <div className="container-editorial">
          <SectionHeader
            headingId="heading-app-development"
            index="03"
            eyebrow="Software & Systems"
            title="APP DEVELOPMENT"
            subtitle="Structured applications built with Python, Java, SQL, and modern toolchains."
          />

          <div className="app-architecture">
            {APP_PROJECTS.length > 0
              ? APP_PROJECTS.map((project, idx) => (
                  <article key={project.id} className="app-row js-reveal">
                    <div className="app-row__index">0{idx + 1}</div>
                    <div className="app-row__body">
                      <div className="app-row__head">
                        <h3>{project.title}</h3>
                        <span className="eyebrow">{project.year}</span>
                      </div>
                      <p>{project.summary}</p>
                      <div className="app-row__footer">
                        <ul className="stack-tags">
                          {project.stack.map((tech) => (
                            <li key={tech}>{tech}</li>
                          ))}
                        </ul>
                        <ProjectActionLinks project={project} />
                      </div>
                    </div>
                  </article>
                ))
              : CATEGORY_PLACEHOLDER_SLOTS.app.map((slot, idx) => (
                  <article key={slot.slotCode} className="app-row js-reveal">
                    <div className="app-row__index">0{idx + 1}</div>
                    <div className="app-row__body">
                      <div className="app-row__head">
                        <h3 className="placeholder-title">{slot.titlePlaceholder}</h3>
                        <span className="eyebrow">{slot.slotCode}</span>
                      </div>
                      <p className="placeholder-copy">{slot.descriptionPlaceholder}</p>
                      <div className="app-row__footer">
                        <span className="eyebrow">{slot.metaPlaceholder}</span>
                      </div>
                    </div>
                  </article>
                ))}
          </div>
        </div>
      </section>

      {/* 5) UI/UX DESIGN: Figma Artboards & Prototypes */}
      <section id="ui-ux-design" className="section-shell" aria-labelledby="heading-ui-ux-design">
        <div className="container-editorial">
          <SectionHeader
            headingId="heading-ui-ux-design"
            index="04"
            eyebrow="Interface Systems & Flows"
            title="UI/UX DESIGN"
            subtitle="Figma wireframes, interactive prototypes, and product design explorations."
          />

          <div className="uiux-grid">
            {UIUX_PROJECTS.length > 0
              ? UIUX_PROJECTS.map((project) => (
                  <article key={project.id} className="uiux-board js-reveal">
                    <div className="uiux-board__frame js-parallax">
                      <span className="eyebrow">Figma Artboard · {project.year}</span>
                      <div className="uiux-wireframe" aria-hidden="true">
                        <div className="uiux-wireframe__bar" />
                        <div className="uiux-wireframe__cols">
                          <span />
                          <span />
                        </div>
                      </div>
                    </div>
                    <div className="uiux-board__meta">
                      <h3>{project.title}</h3>
                      <p>{project.summary}</p>
                      <ul className="stack-tags">
                        {project.stack.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                      <ProjectActionLinks project={project} />
                    </div>
                  </article>
                ))
              : CATEGORY_PLACEHOLDER_SLOTS.uiux.map((slot) => (
                  <article key={slot.slotCode} className="uiux-board js-reveal">
                    <div className="uiux-board__frame js-parallax">
                      <span className="eyebrow">{slot.slotCode} · Figma Artboard</span>
                      <div className="uiux-wireframe" aria-hidden="true">
                        <div className="uiux-wireframe__bar" />
                        <div className="uiux-wireframe__cols">
                          <span />
                          <span />
                        </div>
                      </div>
                    </div>
                    <div className="uiux-board__meta">
                      <span className="eyebrow">{slot.metaPlaceholder}</span>
                      <h3 className="placeholder-title">{slot.titlePlaceholder}</h3>
                      <p className="placeholder-copy">{slot.descriptionPlaceholder}</p>
                    </div>
                  </article>
                ))}
          </div>
        </div>
      </section>

      {/* 6) GRAPHIC DESIGN: Poster & Branding Exhibition */}
      <section
        id="graphic-design"
        className="section-shell"
        aria-labelledby="heading-graphic-design"
      >
        <div className="container-editorial">
          <SectionHeader
            headingId="heading-graphic-design"
            index="05"
            eyebrow="Visual Identity & Print"
            title="GRAPHIC DESIGN"
            subtitle="Posters, typographic compositions, branding systems, and visual studies."
          />

          <div className="graphic-gallery">
            {GRAPHIC_PROJECTS.length > 0
              ? GRAPHIC_PROJECTS.map((project, idx) => (
                  <article key={project.id} className="graphic-plate js-reveal">
                    <div className="graphic-plate__canvas js-parallax">
                      <span className="eyebrow">Plate 0{idx + 1}</span>
                      <span className="graphic-plate__ratio">{project.year}</span>
                    </div>
                    <div className="graphic-plate__caption">
                      <h3>{project.title}</h3>
                      <p>{project.summary}</p>
                      <ProjectActionLinks project={project} />
                    </div>
                  </article>
                ))
              : CATEGORY_PLACEHOLDER_SLOTS.graphic.map((slot) => (
                  <article key={slot.slotCode} className="graphic-plate js-reveal">
                    <div className="graphic-plate__canvas js-parallax">
                      <span className="eyebrow">{slot.slotCode}</span>
                      <span className="graphic-plate__ratio">3 : 4 EXHIBITION FRAME</span>
                    </div>
                    <div className="graphic-plate__caption">
                      <span className="eyebrow">{slot.metaPlaceholder}</span>
                      <h3 className="placeholder-title">{slot.titlePlaceholder}</h3>
                      <p className="placeholder-copy">{slot.descriptionPlaceholder}</p>
                    </div>
                  </article>
                ))}
          </div>
        </div>
      </section>

      {/* 7) MY PROJECTS: Unified Project Index */}
      <section id="my-projects" className="section-shell" aria-labelledby="heading-my-projects">
        <div className="container-editorial">
          <SectionHeader
            headingId="heading-my-projects"
            index="06"
            eyebrow="Unified Archive"
            title="MY PROJECTS"
            subtitle="All work aggregated across web, applications, UI/UX, and graphic design."
          />

          <div className="projects-filter-bar js-reveal" role="tablist" aria-label="Filter projects by discipline">
            {(['all', 'web', 'app', 'uiux', 'graphic'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={projectFilter === cat}
                onClick={() => setProjectFilter(cat)}
                className={`filter-pill ${projectFilter === cat ? 'filter-pill--active' : ''}`}
              >
                {cat === 'all' ? 'All Disciplines' : CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {filteredProjects.length > 0 ? (
            <div className="projects-ledger">
              {filteredProjects.map((project, idx) => (
                <article key={project.id} className="ledger-item">
                  <span className="ledger-item__num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="ledger-item__main">
                    <h3>{project.title}</h3>
                    <p>{project.summary}</p>
                  </div>
                  <span className="eyebrow">{CATEGORY_LABELS[project.category]}</span>
                  <span className="eyebrow">{project.year}</span>
                  <ProjectActionLinks project={project} />
                </article>
              ))}
            </div>
          ) : (
            <div className="projects-empty">
              <p className="eyebrow">Editable Archive Ready</p>
              <p className="projects-empty__text">
                No project entries have been added yet
                {projectFilter !== 'all' ? ` for ${CATEGORY_LABELS[projectFilter]}` : ''}. Add
                real projects to <code>WEB_PROJECTS</code>, <code>APP_PROJECTS</code>,{' '}
                <code>UIUX_PROJECTS</code>, or <code>GRAPHIC_PROJECTS</code> inside{' '}
                <code>src/data/portfolioData.ts</code> and they will automatically appear here.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 8) CONTACT: Email, Social Links & Form */}
      <section id="contact" className="section-shell" aria-labelledby="heading-contact">
        <div className="container-editorial">
          <SectionHeader
            headingId="heading-contact"
            index="07"
            eyebrow="Direct Correspondence"
            title="CONTACT"
            subtitle="Reach out for collaborations, internships, design reviews, or engineering conversations."
          />

          <div className="contact-layout">
            {/* Left Direct Channels */}
            <div className="contact-channels js-reveal">
              <div className="contact-block">
                <span className="eyebrow">Email</span>
                <div className="contact-email-row">
                  <a href={`mailto:${PERSONAL_DETAILS.email}`} className="contact-primary-link">
                    {PERSONAL_DETAILS.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="editorial-btn editorial-btn--ghost contact-copy-btn"
                  >
                    {copiedEmail ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="contact-block">
                <span className="eyebrow">Social Profiles</span>
                <ul className="contact-social-list">
                  <li>
                    <a
                      href={PERSONAL_DETAILS.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-social-link"
                    >
                      <span>LinkedIn</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                  {PERSONAL_DETAILS.extraSocialLinks.map((social) => (
                    <li key={social.label}>
                      {social.url ? (
                        <a
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="contact-social-link"
                        >
                          <span>{social.label}</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <span className="contact-social-placeholder">
                          <span>{social.label}</span>
                          <span className="eyebrow">{social.placeholder}</span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="contact-block">
                <span className="eyebrow">Base</span>
                <p className="contact-location">
                  {PERSONAL_DETAILS.college} · {PERSONAL_DETAILS.location}
                </p>
              </div>
            </div>

            {/* Right Contact Form */}
            <form
              className="contact-form js-reveal"
              onSubmit={handleContactSubmit}
              noValidate
              aria-label="Send a message to Harris Devan G J"
            >
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="contact-name" className="eyebrow">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Your name"
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="contact-email" className="eyebrow">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="contact-subject" className="eyebrow">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={formSubject}
                  onChange={(e) => setFormSubject(e.target.value)}
                  placeholder="Project, collaboration, or inquiry"
                />
              </div>

              <div className="form-field">
                <label htmlFor="contact-message" className="eyebrow">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={formMessage}
                  onChange={(e) => setFormMessage(e.target.value)}
                  placeholder="Write your message..."
                  required
                />
              </div>

              {formFeedback && (
                <p
                  role="status"
                  className={`form-feedback ${
                    formStatus === 'error' ? 'form-feedback--error' : 'form-feedback--ok'
                  }`}
                >
                  {formFeedback}
                </p>
              )}

              <button type="submit" className="editorial-btn editorial-btn--primary">
                <span>Send Message</span>
                <span aria-hidden="true">→</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container-editorial site-footer__inner">
          <span className="eyebrow">
            {PERSONAL_DETAILS.name} — {PERSONAL_DETAILS.role}
          </span>
          <span className="eyebrow">
            {PERSONAL_DETAILS.branch} · {PERSONAL_DETAILS.location}
          </span>
        </div>
      </footer>
    </div>
  );
}
