import { Link } from 'react-router-dom';
import { useSite } from '../../context/SiteContext.jsx';
import { publicApi } from '../../lib/services.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { PageLoader, ErrorState, EmptyState } from '../../components/States.jsx';
import Reveal from '../../components/Reveal.jsx';

const money = (value) => new Intl.NumberFormat('en-BD').format(value);

export default function Services() {
  const { profile } = useSite();
  const { data, loading, error, reload } = useAsync(() => publicApi.services(), []);
  useDocumentTitle('Services & Pricing');
  const items = data?.items || [];
  const whatsapp = String(profile?.contact?.whatsapp || '').replace(/\D/g, '');

  function order(service, pack) {
    if (!whatsapp) return;
    const price = pack ? `৳${money(pack.price)}` : service.startingPrice !== null ? `৳${money(service.startingPrice)}+` : 'Price to be discussed';
    const message = [
      'Hello Huzaifa, I would like to place an order.',
      `Service: ${service.title}`,
      pack ? `Package: ${pack.name}` : '',
      `Price: ${price}`,
      'Please share the next steps.'
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="pt-28 sm:pt-32">
      <section className="container-x pb-20">
        <Reveal>
          <p className="eyebrow">CREATIVE SERVICES / PRICING</p>
          <h1 className="display-heading mt-3 max-w-4xl text-5xl font-extrabold tracking-tight sm:text-7xl">Good design.<br/><span className="gradient-text">Clear value.</span></h1>
          <p className="mt-4 max-w-2xl text-muted">Thoughtful visual solutions for brands, businesses and ideas. Choose the package that fits your project.</p>
        </Reveal>
        {loading && <div className="pt-10"><PageLoader /></div>}
        {error && <div className="pt-10"><ErrorState message={error} onRetry={reload} /></div>}
        {!loading && !error && items.length === 0 && <div className="pt-10"><EmptyState title="Services are being updated" text="Please check back soon." /></div>}
        <div className="mt-16 grid items-stretch gap-7 xl:grid-cols-2">
          {items.map((service, index) => (
            <Reveal key={service.id} delay={index * 45}>
              <article className="service-card card card-hover relative flex h-full flex-col overflow-hidden rounded-[1.7rem] border-white/[0.08] bg-[#12121c] p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div><p className="eyebrow">SERVICE {String(index+1).padStart(2,'0')}</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{service.title}</h2></div>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/15 to-accent-2/10 text-2xl text-accent">✳</span>
                </div>
                {service.description && <p className="mb-6 max-w-2xl text-sm text-muted">{service.description}</p>}
                {service.packages?.length > 0 ? (
                  <div className="grid flex-1 gap-4 sm:grid-cols-2">
                    {service.packages.map((pack) => (
                      <div key={pack.name} className={`relative flex flex-col rounded-2xl border p-5 ${pack.name.toLowerCase() === 'premium' ? 'border-accent/45 bg-gradient-to-b from-accent/[0.11] to-[#171522]' : 'border-white/[0.09] bg-white/[0.025]'}`}>
                        {pack.name.toLowerCase() === 'premium' && <span className="absolute -top-3 right-4 rounded-full bg-accent px-3 py-1 text-[10px] font-bold tracking-[.16em] text-white">RECOMMENDED</span>}
                        <p className="text-xs font-bold tracking-[.2em] text-muted">{pack.name.toUpperCase()}</p>
                        <p className="mt-3 text-3xl font-extrabold tracking-tight text-white">৳{money(pack.price)}</p>
                        {pack.description && <p className="mt-2 text-xs leading-relaxed text-muted">{pack.description}</p>}
                        {pack.features?.length > 0 && <ul className="mt-5 flex-1 space-y-3 text-sm text-muted">{pack.features.map((feature, i) => <li key={i} className="flex items-start gap-2.5"><span className="mt-0.5 text-accent">✓</span><span>{feature}</span></li>)}</ul>}
                        <button className="btn-primary btn-sm mt-6 w-full justify-center" onClick={() => order(service, pack)} disabled={!whatsapp}>Order {pack.name}</button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-auto rounded-2xl border border-white/[0.09] bg-white/[0.025] p-5">
                    <p className="text-xs font-bold tracking-[.2em] text-muted">STARTING FROM</p>
                    <p className="mt-2 text-3xl font-extrabold gradient-text">{service.startingPrice !== null ? `৳${money(service.startingPrice)}+` : 'Let’s discuss'}</p>
                    {service.deliveryTime && <p className="mt-2 text-xs text-muted">Delivery: {service.deliveryTime}</p>}
                    {service.inclusions?.length > 0 && <ul className="mt-4 space-y-2 text-sm text-muted">{service.inclusions.map((line) => <li key={line}>✓ {line}</li>)}</ul>}
                    <button className="btn-primary btn-sm mt-5 w-full justify-center" onClick={() => order(service)} disabled={!whatsapp}>Order via WhatsApp</button>
                  </div>
                )}
                {!whatsapp && <p className="mt-3 text-xs text-muted">WhatsApp number is not configured yet.</p>}
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-muted">Need something custom? <Link to="/contact" className="text-accent hover:underline">Get in touch</Link>.</p>
      </section>
    </div>
  );
}
