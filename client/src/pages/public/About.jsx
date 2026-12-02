
import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext.jsx';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { imageSrc } from '../../lib/api.js';
import { publicApi } from '../../lib/services.js';
import { useAsync } from '../../hooks/useAsync.js';
import Reveal from '../../components/Reveal.jsx';
import SocialLinks from '../../components/SocialLinks.jsx';
import { ErrorState, PageLoader } from '../../components/States.jsx';

export default function About() {
  const { profile, loading, error, refresh } = useSite();

  useDocumentTitle('About');

  if (loading) return <PageLoader />;

  if (error || !profile) {
    return (
      <div className="pt-28">
        <ErrorState message={error} onRetry={refresh} />
      </div>
    );
  }

  const {
    about = {},
    skills = [],
    experience = [],
    hero = {},
    contact = {},
    socials = [],
  } = profile;

  const photo = imageSrc(hero.image);
  const { data: serviceData, loading: servicesLoading } = useAsync(() => publicApi.services(), []);
  const serviceItems = serviceData?.items || [];

  const categories = [
    ...new Set(
      skills.map((skill) => skill.category).filter(Boolean)
    ),
  ];

  const ungrouped = skills.filter((skill) => !skill.category);

  const sortedExperience = [...experience].sort((a, b) => {
    const dateValue = (item) => {
      const date = item.startDate || (item.startYear ? `${item.startYear}-01-01` : '');
      const timestamp = date ? Date.parse(`${date}T00:00:00`) : 0;
      return Number.isFinite(timestamp) ? timestamp : 0;
    };
    return dateValue(b) - dateValue(a);
  });

  const formatExperienceDate = (value) => {
    if (!value) return '';
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  };

  return (
    <div className="pt-28 sm:pt-32">

      {/* About / Introduction */}
      <section className="container-x pb-16">
        <div className="about-intro-grid grid gap-12 rounded-[2.5rem] border border-white/[0.07] bg-[#11111a] p-6 sm:p-10 lg:grid-cols-[.82fr_1.18fr] lg:items-center">

          {/* Profile Image */}
          <Reveal>
            <div className="about-portrait relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[2rem] border border-line bg-surface">

              {photo ? (
                <img
                  src={photo}
                  alt={hero.name || 'Profile photo'}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="grid h-full place-items-center text-6xl font-bold gradient-text">
                  HA
                </div>
              )}

            </div>
          </Reveal>

          {/* Profile Information */}
          <Reveal delay={120}>
            <p className="eyebrow">About</p>

            <h1 className="display-heading mt-3 text-5xl font-extrabold tracking-tight sm:text-6xl">
              {hero.name}
            </h1>

            <p className="mt-2 text-lg text-accent-2">
              {hero.title}
            </p>

            <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-muted sm:text-lg">
              {about.bio || 'Bio coming soon.'}
            </p>

            {/* Highlights */}
            {about.highlights?.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                {about.highlights.map((highlight, index) => (
                  <span
                    key={`${highlight}-${index}`}
                    className="badge px-4 py-1.5 text-text"
                  >
                    {highlight}
                  </span>
                ))}
              </div>
            )}

            {/* Location and Availability */}
            {(contact.location || contact.availability) && (
              <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">

                {contact.location && (
                  <div>
                    <dt className="text-muted">Based in</dt>
                    <dd className="font-medium">
                      {contact.location}
                    </dd>
                  </div>
                )}

                {contact.availability && (
                  <div>
                    <dt className="text-muted">Availability</dt>
                    <dd className="font-medium">
                      {contact.availability}
                    </dd>
                  </div>
                )}

              </dl>
            )}

            {/* Social Media Icons */}
            {socials.length > 0 && (
              <div className="mt-8">
                <SocialLinks socials={socials} />
              </div>
            )}

          </Reveal>
        </div>
      </section>

      {/* Skills */}
      {skills.length > 0 && (
        <section className="section">
          <div className="container-x grid gap-12 lg:grid-cols-2">

            <Reveal>
              <p className="eyebrow">Skills</p>

              <h2 className="mt-3 text-3xl font-bold">
                Tools & <span className="font-script gradient-text text-5xl font-normal">expertise</span>
              </h2>

              <div className="mt-8 space-y-6">

                {[
                  ...categories.map((category) => [
                    category,
                    skills.filter(
                      (skill) => skill.category === category
                    ),
                  ]),
                  ...(ungrouped.length
                    ? [['Other', ungrouped]]
                    : []),
                ].map(([group, list]) => (
                  <div key={group}>

                    <p className="mb-3 text-sm font-semibold text-muted">
                      {group}
                    </p>

                    <div className="space-y-4">
                      {list.map((skill, index) => (
                        <div key={`${skill.name}-${index}`}>

                          <div className="mb-1.5 flex justify-between text-sm">
                            <span>{skill.name}</span>

                            <span className="text-muted">
                              {skill.level}%
                            </span>
                          </div>

                          <div
                            className="h-2 overflow-hidden rounded-full bg-white/10"
                            role="progressbar"
                            aria-label={skill.name}
                            aria-valuenow={skill.level}
                            aria-valuemin={0}
                            aria-valuemax={100}
                          >
                            <div
                              className="h-full rounded-full transition-[width] duration-1000"
                              style={{
                                width: `${skill.level}%`,
                                background:
                                  'linear-gradient(90deg,var(--color-accent),var(--color-accent-2))',
                              }}
                            />
                          </div>

                        </div>
                      ))}
                    </div>

                  </div>
                ))}

              </div>
            </Reveal>

          </div>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="section">
          <div className="container-x">

            <Reveal>
              <p className="eyebrow">Experience</p>

              <h2 className="mt-3 text-3xl font-bold">
                Where I have <span className="font-script gradient-text text-5xl font-normal">worked</span>
              </h2>
            </Reveal>

            <ol className="experience-timeline relative mt-12 grid gap-5 md:grid-cols-2">

              {sortedExperience.map((item, index) => {
                const companyUrl =
                  typeof item.companyUrl === 'string' &&
                  /^https?:\/\/[^\s]+$/i.test(
                    item.companyUrl.trim()
                  )
                    ? item.companyUrl.trim()
                    : '';

                return (
                  <li key={`${item.company}-${index}`} className="relative rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6">

                    <Reveal delay={index * 100}>

                      <span
                        className="mb-4 block h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_14px_var(--color-accent)]"
                        aria-hidden="true"
                      />

                      <p className="text-sm font-medium text-accent">
                        {item.startDate || item.endDate
                          ? `${formatExperienceDate(item.startDate)} – ${item.endDate ? formatExperienceDate(item.endDate) : 'Present'}`
                          : [item.startYear, item.endYear].filter(Boolean).join(' – ')}
                      </p>

                      <h3 className="mt-1 text-xl font-semibold">

                        {item.role}

                        {item.company && (
                          <>
                            <span className="text-muted"> · </span>

                            {companyUrl ? (
                              <a
                                href={companyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted underline decoration-transparent underline-offset-4 transition hover:text-accent hover:decoration-current"
                                title={`Visit ${item.company}`}
                              >
                                {item.company}
                                <span className="ml-1 text-xs" aria-hidden="true">
                                  ↗
                                </span>
                              </a>
                            ) : (
                              <span className="text-muted">
                                {item.company}
                              </span>
                            )}
                          </>
                        )}

                      </h3>

                      {item.description && (
                        <p className="mt-2 max-w-2xl text-sm text-muted">
                          {item.description}
                        </p>
                      )}

                    </Reveal>

                  </li>
                );
              })}

            </ol>
          </div>
        </section>
      )}

      {/* Services */}
      {serviceItems.length > 0 && (
        <section className="section relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-80 w-80 rounded-full bg-accent-2/10 blur-[110px]" />
          <div className="container-x relative">
            <Reveal>
              <p className="eyebrow">Services</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                How I can <span className="font-script gradient-text text-5xl font-normal sm:text-6xl">help</span>
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {serviceItems.map((service, index) => (
                <Reveal key={`${service.title}-${index}`} delay={index * 65}>
                  <Link to="/services" aria-label={`Explore ${service.title}`} className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-white/[0.055] to-white/[0.015] p-6 transition duration-500 hover:-translate-y-2 hover:border-accent/40 hover:shadow-[0_24px_60px_rgba(0,0,0,.24)]">
                    <span className="absolute right-5 top-4 text-xs tracking-[.18em] text-white/25">{String(index + 1).padStart(2, '0')}</span>
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border border-accent/20 bg-accent/[0.09] text-2xl text-[#ff8db8] transition duration-500 group-hover:rotate-[-8deg] group-hover:scale-110">{service.icon || '✦'}</span>
                    <h3 className="mt-6 text-lg font-semibold tracking-tight">{service.title}</h3>
                    {service.description && <p className="mt-2 text-sm leading-6 text-muted">{service.description}</p>}
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent transition group-hover:gap-3">Explore service <span aria-hidden="true">↗</span></span>
                  </Link>
                </Reveal>
              ))}
            </div>
            {servicesLoading && <p className="mt-6 text-center text-sm text-muted">Loading services…</p>}
          </div>
        </section>
      )}

    </div>
  );
}
