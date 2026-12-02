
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

/* HORIZONTAL FEATURED PROJECT SHOWCASE */

function FeaturedProjectCard({ project, index, isClone = false }) {
  const images = useMemo(() => {
    const uploaded = Array.isArray(project.images) ? project.images.map((item) => imageSrc(item)).filter(Boolean) : [];
    return uploaded.length ? uploaded : [imageSrc(project.image)].filter(Boolean);
  }, [project]);
  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => {
    if (isClone || images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % images.length), 3600);
    return () => window.clearInterval(timer);
  }, [images, isClone]);
  if (!images.length) return null;
  return (
    <Link
      to={`/projects/${project.id}`}
      className="featured-masonry-item"
      aria-label={`View ${project.title} project`}
      tabIndex={isClone ? -1 : undefined}
    >
      <span className="featured-masonry-image-stage">
        {images.map((src, imageIndex) => (
          <img
            key={`${src}-${imageIndex}`}
            src={src}
            alt={isClone ? '' : `${project.title} — image ${imageIndex + 1}`}
            className={imageIndex === activeIndex ? 'is-active' : ''}
            loading={imageIndex < 2 ? 'eager' : 'lazy'}
          />
        ))}
      </span>
      <span className="featured-masonry-shade" />
      <span className="featured-masonry-category">{project.category || 'Selected work'}</span>
      <span className="featured-masonry-meta">
        <span>
          <strong>{project.title}</strong>
          <small>{project.client || 'View project'}{images.length > 1 ? ` · ${String(activeIndex + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}` : ''}</small>
        </span>
        <span className="featured-masonry-arrow" aria-hidden="true">↗</span>
      </span>
      {images.length > 1 && <span className="featured-masonry-progress" aria-hidden="true"><i style={{ width: `${((activeIndex + 1) / images.length) * 100}%` }} /></span>}
    </Link>
  );
}

function FeaturedImageGallery({ projects }) {
  const visibleProjects = projects.filter((project) => imageSrc(project.image) || (Array.isArray(project.images) && project.images.some((item) => imageSrc(item))));
  if (!visibleProjects.length) return null;
  return (
    <div className="featured-masonry-gallery" aria-label="Featured project showcase">
      <div className="featured-masonry-track">
        <div className="featured-masonry-set">
          {visibleProjects.map((project, index) => <FeaturedProjectCard key={project.id} project={project} index={index} />)}
        </div>
        {visibleProjects.length > 1 && (
          <div className="featured-masonry-set" aria-hidden="true">
            {visibleProjects.map((project, index) => <FeaturedProjectCard key={`clone-${project.id}`} project={project} index={index} isClone />)}
          </div>
        )}
      </div>
    </div>
  );
}
/* HOME PAGE */

export default function Home() {
  const { profile, loading, error, refresh } = useSite();
  const projects = useAsync(() => publicApi.projects(), []);
  const serviceCatalog = useAsync(() => publicApi.services(), []);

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
    return (starred.length ? starred : list);
  }, [projects.data]);

  if (loading) return <PageLoader />;

  if (error || !profile) {
    return (
      <div className="pt-28">
        <ErrorState message={error} onRetry={refresh} />
      </div>
    );
  }

  const { hero, about } = profile;
  const services = serviceCatalog.data?.items || [];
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

      {/* CREATIVE SHOWREEL */}
      <section className="section home-showreel-section relative overflow-hidden">
        <style>{`
          .home-showreel-frame{position:relative;isolation:isolate;overflow:hidden;border:1px solid rgba(255,255,255,.12);border-radius:28px;background:#08080d;box-shadow:0 30px 90px rgba(0,0,0,.35)}
          .home-showreel-frame:before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;border-radius:inherit;background:linear-gradient(135deg,rgba(236,67,130,.16),transparent 35%,transparent 70%,rgba(124,92,255,.13))}
          .home-showreel-video{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#08080d}
          .home-showreel-topline{display:flex;align-items:center;gap:9px;color:rgba(255,255,255,.56);font-size:10px;letter-spacing:.2em;text-transform:uppercase}
          .home-showreel-topline:before{content:"";width:7px;height:7px;border-radius:50%;background:var(--color-accent);box-shadow:0 0 14px var(--color-accent)}
          @media(max-width:640px){.home-showreel-frame{border-radius:18px}.home-showreel-video{aspect-ratio:16/9;object-fit:contain}}
          @media(prefers-reduced-motion:reduce){.home-showreel-video{animation:none}}
        `}</style>
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 h-80 w-80 rounded-full bg-accent/10 blur-[120px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-accent-2/10 blur-[120px]" />
        <div className="container-x relative">
          <Reveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="eyebrow">Behind the visuals</p>
                <h2 className="mt-3 text-3xl font-bold sm:text-4xl">A little motion. <span className="font-script text-[1.35em] align-[-0.08em]">A lot of imagination.</span></h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">A glimpse into my creative world, where ideas turn into visuals.</p>
              </div>
              <span className="home-showreel-topline mb-1">Creative showreel</span>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="home-showreel-frame">
              <video
                className="home-showreel-video"
                src="/assets/video.mp4"
                aria-label="Huzaifa Abir creative showreel"
                controls
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ABOUT */}

      {(about.bio || about.highlights?.length > 0) && (
        <section className="section">
          <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <p className="eyebrow">About me</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Design that works as hard as your <span className="font-script text-[1.35em] align-[-0.08em]">message.</span>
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
        <section className="section home-services-section relative overflow-hidden">
          <style>{`
            .home-service-card{position:relative;display:flex;height:100%;min-height:245px;flex-direction:column;overflow:hidden;border:1px solid rgba(255,255,255,.09);border-radius:22px;background:linear-gradient(145deg,rgba(255,255,255,.055),rgba(255,255,255,.018));padding:25px;color:inherit;text-decoration:none;isolation:isolate;transition:transform .55s cubic-bezier(.16,1,.3,1),border-color .4s ease,background .4s ease,box-shadow .5s ease}
            .home-service-card:before{content:"";position:absolute;inset:-1px;z-index:-1;opacity:0;background:radial-gradient(420px circle at var(--pointer-x,50%) var(--pointer-y,50%),rgba(236,67,130,.18),transparent 42%);transition:opacity .35s ease}
            .home-service-card:after{content:"";position:absolute;top:0;left:-130%;width:70%;height:100%;pointer-events:none;background:linear-gradient(105deg,transparent,rgba(255,255,255,.075),transparent);transform:skewX(-18deg)}
            .home-service-card:hover{transform:translateY(-8px);border-color:rgba(236,67,130,.42);background:linear-gradient(145deg,rgba(236,67,130,.09),rgba(124,92,255,.045));box-shadow:0 24px 65px rgba(0,0,0,.25),0 0 35px rgba(236,67,130,.07)}
            .home-service-card:hover:before{opacity:1}.home-service-card:hover:after{left:150%;transition:left .9s cubic-bezier(.16,1,.3,1)}
            .home-service-symbol{display:grid;width:48px;height:48px;place-items:center;border:1px solid rgba(236,67,130,.24);border-radius:15px;background:linear-gradient(135deg,rgba(236,67,130,.16),rgba(124,92,255,.13));color:#ff8db8;font-size:22px;transition:transform .5s cubic-bezier(.16,1,.3,1),box-shadow .4s ease}
            .home-service-card:hover .home-service-symbol{transform:rotate(-8deg) scale(1.08);box-shadow:0 0 25px rgba(236,67,130,.2)}
            .home-service-index{position:absolute;top:22px;right:23px;color:rgba(255,255,255,.2);font-size:11px;letter-spacing:.16em}
            .home-service-arrow{display:grid;width:32px;height:32px;place-items:center;border:1px solid rgba(255,255,255,.14);border-radius:50%;color:rgba(255,255,255,.8);transition:transform .35s ease,background .35s ease}
            .home-service-card:hover .home-service-arrow{transform:translate(3px,-3px);background:rgba(236,67,130,.22)}
            @media(prefers-reduced-motion:reduce){.home-service-card,.home-service-symbol,.home-service-arrow{transition:none!important}.home-service-card:hover{transform:none}.home-service-card:after{display:none}}
          `}</style>
          <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/4 h-80 w-80 rounded-full bg-accent/10 blur-[110px]" />
          <div className="container-x relative">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                  <p className="eyebrow">What I do / How I help</p>
                  <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Services<span className="gradient-text">.</span></h2>
                  <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">Creative solutions designed to make your brand stand out.</p>
                </div>
                <span className="hidden items-center gap-2 pb-2 text-xs tracking-[.18em] text-muted sm:flex"><i className="h-2 w-2 animate-pulse rounded-full bg-accent shadow-[0_0_14px_var(--color-accent)]" /> AVAILABLE FOR PROJECTS</span>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, i) => {
                const prices = (service.packages || []).map((pack) => Number(pack.price)).filter((price) => Number.isFinite(price) && price > 0);
                const startingPrice = prices.length ? Math.min(...prices) : null;
                return (
                  <Reveal key={service.id || service.title} delay={i * 65}>
                    <Link to="/services" className="home-service-card group">
                      <span className="home-service-index">{String(i + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}</span>
                      <span className="home-service-symbol" aria-hidden="true">{service.icon || ['✳', '◈', '✦', '▧', '✺'][i % 5]}</span>
                      <h3 className="mt-7 text-xl font-semibold tracking-tight">{service.title}</h3>
                      {service.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{service.description}</p>}
                      <div className="mt-auto flex items-end justify-between gap-3 pt-7">
                        <span className="flex flex-col gap-1">
                          {startingPrice !== null ? <><small className="text-[10px] uppercase tracking-[.16em] text-muted">Starting from</small><strong className="text-lg font-semibold">৳{new Intl.NumberFormat('en-BD').format(startingPrice)}</strong></> : <small className="text-xs text-muted">Custom pricing</small>}
                        </span>
                        <span className="home-service-arrow" aria-hidden="true">↗</span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <p className="text-xs text-muted">Hover over a service to explore. Select one to view packages.</p>
              <Link to="/services" className="btn-ghost btn-sm">Explore all services & pricing <span aria-hidden="true">↗</span></Link>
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

              <h2 className="relative text-3xl font-bold sm:text-4xl">Have a <span className="font-script text-[1.4em] align-[-0.08em]">project</span> in mind?</h2>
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
