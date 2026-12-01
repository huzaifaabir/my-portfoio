
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { useSite } from '../../context/SiteContext.jsx';
import { publicApi } from '../../lib/services.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { imageSrc } from '../../lib/api.js';

import BrandPartnersMarquee from '../../components/BrandPartnersMarquee.jsx';
import Reveal from '../../components/Reveal.jsx';

import {
  ErrorState,
  PageLoader,
  SkeletonCards,
  EmptyState,
} from '../../components/States.jsx';

/* CTA LINK */

function CtaLink({ href, className, children }) {
  if (!href) return null;

  return href.startsWith('/') ? (
    <Link to={href} className={className}>{children}</Link>
  ) : (
    <a href={href} className={className}>{children}</a>
  );
}

/* CINEMATIC NAME */

function AnimatedName({ name }) {
  const letters = useMemo(
    () => Array.from(name || 'HUZAIFA ABIR'),
    [name]
  );

  return (
    <span className="hero-name-animation" aria-label={name || 'HUZAIFA ABIR'}>
      {letters.map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          className="hero-name-char"
          style={{ '--char-index': index }}
          aria-hidden="true"
        >
          {letter === ' ' ? '\u00A0' : letter}
        </span>
      ))}
    </span>
  );
}

/* FLOATING PHOTOSHOP TOOLS */

const photoshopTools = [
  {
    name: 'Move Tool',
    className: 'tool-move',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M24 4V44M4 24H44M24 4L17 12M24 4L31 12M24 44L17 36M24 44L31 36M4 24L12 17M4 24L12 31M44 24L36 17M44 24L36 31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  },
  {
    name: 'Brush Tool',
    className: 'tool-brush',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M31 6L42 17L22 37L11 26L31 6Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /><path d="M11 26C8 30 7 34 9 37C11 40 17 39 20 35M8 42H25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>,
  },
  {
    name: 'Pen Tool',
    className: 'tool-pen',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M24 4L39 19L24 44L9 19L24 4Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /><path d="M9 19H39M24 4L24 44" stroke="currentColor" strokeWidth="2" /><circle cx="24" cy="19" r="3" fill="currentColor" /></svg>,
  },
  {
    name: 'Crop Tool',
    className: 'tool-crop',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M15 5V33C15 35 17 37 19 37H44M5 15H33C35 15 37 17 37 19V44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  },
  {
    name: 'Type Tool',
    className: 'tool-type',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M8 11V6H40V11M24 6V42M16 42H32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  },
  {
    name: 'Lasso Tool',
    className: 'tool-lasso',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M24 7C35 7 43 13 43 21C43 29 35 34 24 34C13 34 5 29 5 21C5 13 13 7 24 7Z" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 3" /><path d="M18 34C17 39 19 43 23 43C26 43 28 40 27 37" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>,
  },
  {
    name: 'Magic Wand',
    className: 'tool-wand',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M9 39L34 14L40 20L15 45L9 39Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /><path d="M31 5V10M29 7H34M42 29V34M40 31H45M10 5V10M8 7H13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>,
  },
  {
    name: 'Eyedropper',
    className: 'tool-eyedropper',
    icon: <svg viewBox="0 0 48 48" fill="none"><path d="M35 5L43 13L37 19L29 11L35 5Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" /><path d="M29 11L11 29L7 41L19 37L37 19M24 16L32 24" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  },
];

function FloatingPhotoshopTools() {
  return (
    <div className="hero-tools-layer" aria-hidden="true">
      {photoshopTools.map((tool) => (
        <div key={tool.name} className={`hero-tool-icon ${tool.className}`} title={tool.name}>
          {tool.icon}
        </div>
      ))}
    </div>
  );
}

/* VERTICAL PARALLAX FEATURED IMAGE WALL */

function FeaturedProjectCard({ project, index }) {
  const images = useMemo(() => {
    const uploaded = Array.isArray(project.images) ? project.images.map((item) => imageSrc(item)).filter(Boolean) : [];
    return uploaded.length ? uploaded : [imageSrc(project.image)].filter(Boolean);
  }, [project]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState('4 / 3');
  useEffect(() => {
    if (images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % images.length), 3000);
    return () => window.clearInterval(timer);
  }, [images]);
  if (!images.length) return null;
  return (
    <Link to={`/projects/${project.id}`} className="featured-masonry-item" data-masonry-item style={{ '--masonry-index': index }} aria-label={`View ${project.title} project`}>
      <span className="featured-masonry-image-stage" style={{ aspectRatio }}>
        {images.map((src, imageIndex) => (
          <img key={`${src}-${imageIndex}`} src={src} alt={`${project.title} — image ${imageIndex + 1}`} className={imageIndex === activeIndex ? 'is-active' : ''} loading={imageIndex < 2 ? 'eager' : 'lazy'} onLoad={(event) => { if (imageIndex === 0) setAspectRatio(`${event.currentTarget.naturalWidth} / ${event.currentTarget.naturalHeight}`); }} />
        ))}
      </span>
      <span className="featured-masonry-shade" />
      <span className="featured-masonry-category">{project.category || 'Selected work'}</span>
      <span className="featured-masonry-meta"><span><strong>{project.title}</strong><small>{project.client || 'View project'}{images.length > 1 ? ` · ${String(activeIndex + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}` : ''}</small></span><span className="featured-masonry-arrow" aria-hidden="true">↗</span></span>
      {images.length > 1 && <span className="featured-masonry-progress" aria-hidden="true"><i style={{ width: `${((activeIndex + 1) / images.length) * 100}%` }} /></span>}
    </Link>
  );
}

function FeaturedImageGallery({ projects }) {
  const galleryRef = useRef(null);
  const columns = useMemo(() => [0, 1, 2].map((columnIndex) => projects.filter((_, index) => index % 3 === columnIndex)), [projects]);
  useEffect(() => {
    const root = galleryRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root?.querySelectorAll('[data-masonry-item]').forEach((item) => item.classList.add('is-visible'));
      return undefined;
    }
    const items = root.querySelectorAll('[data-masonry-item]');
    if (typeof IntersectionObserver === 'undefined') { items.forEach((item) => item.classList.add('is-visible')); return undefined; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [projects]);
  if (!projects.length) return null;
  return (
    <div ref={galleryRef} className="featured-masonry-gallery">
      {columns.map((items, columnIndex) => (
        <div className="featured-masonry-column" key={columnIndex}>
          {items.map((project, itemIndex) => <FeaturedProjectCard key={project.id} project={project} index={columnIndex + itemIndex * 3} />)}
        </div>
      ))}
    </div>
  );
}
/* HOME PAGE */

export default function Home() {
  const { profile, loading, error, refresh } = useSite();
  const projects = useAsync(() => publicApi.projects(), []);

  useDocumentTitle('');

  const heroRef = useRef(null);
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    const element = heroRef.current;

    if (!element || typeof IntersectionObserver === 'undefined') {
      setHeroVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setHeroVisible(entry.isIntersecting),
      { threshold: 0.12 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const featured = useMemo(() => {
    const list = projects.data?.items || [];
    const starred = list.filter((p) => p.featured);
    return (starred.length ? starred : list).slice(0, 3);
  }, [projects.data]);

  if (loading) return <PageLoader />;

  if (error || !profile) {
    return (
      <div className="pt-28">
        <ErrorState message={error} onRetry={refresh} />
      </div>
    );
  }

  const { hero, about, services = [] } = profile;
  const heroImage = imageSrc(hero.image);

  return (
    <>
      {/* HERO */}

      <section
        ref={heroRef}
        className={`hero-section hero-editorial relative isolate overflow-hidden pt-28 sm:pt-32 ${heroVisible ? 'is-visible' : ''}`}
      >
        <FloatingPhotoshopTools />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(closest-side,var(--color-accent),transparent)' }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-40 -z-10 h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(closest-side,var(--color-accent-2),transparent)' }}
        />

        <div className="container-x relative z-[1] grid min-h-[680px] items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="relative z-[1]">
            {hero.badge && (
              <span className="hero-badge badge mb-6 gap-2 bg-white/5 text-text">
                <span className="h-2 w-2 rounded-full bg-success shadow-[0_0_12px_var(--color-success)]" />
                {hero.badge}
              </span>
            )}

            <p className="hero-intro eyebrow mb-5">Independent Graphic Designer & Visual Storyteller</p>

            <h1 className="hero-name-heading mt-2 w-full max-w-[780px] text-5xl font-extrabold sm:text-7xl lg:text-[5.8rem] lg:leading-[1.02]">
              <AnimatedName name={hero.name?.trim() || "Huzaifa Abir"} />
            </h1>

            <p className="hero-title mt-5 max-w-xl text-2xl font-semibold leading-tight text-white sm:text-3xl">
              {hero.title}
            </p>

            {hero.tagline && (
              <p className="hero-tagline mt-6 max-w-lg text-base leading-8 text-muted sm:text-lg">
                {hero.tagline}
              </p>
            )}

            <div className="hero-actions mt-10 flex flex-wrap gap-3">
              <CtaLink href={hero.primaryHref} className="btn-primary">
                {hero.primaryLabel}
              </CtaLink>
              <CtaLink href={hero.secondaryHref} className="btn-ghost">
                {hero.secondaryLabel}
              </CtaLink>
            </div>
          </div>

          {/* IMAGE + OUTER TRANSFORM FRAME */}

          <div className="hero-image-container relative z-[1] mx-auto w-full max-w-[470px] lg:translate-x-4">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[2rem] opacity-45 blur-2xl"
              style={{ background: 'linear-gradient(135deg,var(--color-accent),var(--color-accent-2))' }}
            />
            <div className="hero-image-frame relative aspect-[4/5] overflow-hidden rounded-[2.5rem] border border-white/10 bg-surface shadow-2xl shadow-black/30">
              {heroImage ? (
                <img
                  src={heroImage}
                  alt={hero.name}
                  className="h-full w-full object-cover object-top"
                  fetchPriority="high"
                />
              ) : (
                <div className="grid h-full place-items-center text-7xl font-bold gradient-text">
                  HA
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <BrandPartnersMarquee />

      {/* ABOUT */}

      {(about.bio || about.highlights?.length > 0) && (
        <section className="section">
          <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <p className="eyebrow">About me</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Design that works as hard as your message.
              </h2>
              <p className="mt-5 whitespace-pre-line text-muted">{about.bio}</p>
              <Link to="/about" className="btn-ghost mt-8">Read more about me →</Link>
            </Reveal>

            <Reveal delay={150} className="flex flex-wrap content-start gap-3">
              {(about.highlights || []).map((h) => (
                <span key={h} className="glass px-5 py-3 text-sm font-medium">{h}</span>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* SERVICES */}

      {services.length > 0 && (
        <section className="section">
          <div className="container-x">
            <Reveal>
              <p className="eyebrow">What I do</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Services</h2>
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => (
                <Reveal key={s.title} delay={i * 80}>
                  <div className="card card-hover h-full">
                    <p className="text-3xl">{s.icon || '✦'}</p>
                    <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                    {s.description && <p className="mt-2 text-sm text-muted">{s.description}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link to="/services" className="btn-ghost btn-sm">View services & pricing →</Link>
            </div>
          </div>
        </section>
      )}

      {/* FEATURED WORK */}

      <section className="section" id="work">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="eyebrow">Selected work</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Featured projects</h2>
            </Reveal>
            <Link to="/projects" className="btn-ghost btn-sm">View all projects</Link>
          </div>

          <div className="mt-12">
            {projects.loading && <SkeletonCards count={3} />}

            {projects.error && (
              <ErrorState message={projects.error} onRetry={projects.reload} />
            )}

            {!projects.loading && !projects.error && featured.length === 0 && (
              <EmptyState title="Projects are coming soon" text="Check back shortly to see new work." />
            )}

            {featured.length > 0 && (
              <div className="mt-12">
                <FeaturedImageGallery projects={featured} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}

      <section className="section">
        <div className="container-x">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface p-10 text-center sm:p-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-0 opacity-30"
                style={{ background: 'radial-gradient(60% 80% at 50% 0%,var(--color-accent),transparent)' }}
              />

              <h2 className="relative text-3xl font-bold sm:text-4xl">Have a project in mind?</h2>
              <p className="relative mx-auto mt-4 max-w-xl text-muted">
                Tell me about your idea, timeline and goals, and I will get back to you soon.
              </p>
              <div className="relative mt-8">
                <Link to="/contact" className="btn-primary">Start a conversation</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
