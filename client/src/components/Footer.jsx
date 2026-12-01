
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext.jsx';
import SocialLinks from './SocialLinks.jsx';

export default function Footer() {
  const { profile } = useSite();
  const year = new Date().getFullYear();
  const socials = profile?.socials || [];

  return (
    <footer className="site-footer relative mt-24 overflow-hidden border-t border-white/[0.08]">
      <div className="container-x relative grid gap-10 py-14 sm:py-16 md:grid-cols-[1.2fr_0.8fr] md:items-end">
        <div>
          <p className="text-lg font-semibold">
            {profile?.siteName || 'Designed By Huzaifa'}
          </p>

          {profile?.footerText && (
            <p className="mt-2 max-w-md text-sm text-muted">
              {profile.footerText}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-5 md:items-end">
          {socials.length > 0 && (
            <SocialLinks socials={socials} />
          )}

          <nav
            className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted"
            aria-label="Footer navigation"
          >
            <Link to="/projects" className="hover:text-white">
              Work
            </Link>

            <Link to="/about" className="hover:text-white">
              About
            </Link>

            <Link to="/services" className="hover:text-white">
              Services
            </Link>

            <Link to="/contact" className="hover:text-white">
              Contact
            </Link>
          </nav>

          <p className="text-xs text-muted">
            © {year} {profile?.siteName || 'Huzaifa Abir'}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
