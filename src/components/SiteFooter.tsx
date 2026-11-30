import Link from "next/link";
import { LogoVertical } from "@/components/Logo";
import { nav, site } from "@/config/site";

const link = "transition-colors hover:text-gold-300";

export function SiteFooter() {
  return (
    <footer className="bg-navy-900 text-cream-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <LogoVertical className="h-28 w-auto text-gold-200" />
          <p className="mt-4 text-sm text-navy-200">
            У туризмі з {site.since} року.
          </p>
        </div>

        <nav aria-label="Меню у футері">
          <h2 className="eyebrow text-gold-300">
            Розділи
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link className={link} href={item.href}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className={link} href="/faq">
                Питання та відповіді
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="eyebrow text-gold-300">
            Контакти
          </h2>
          <address className="mt-4 space-y-2 text-sm not-italic">
            <p>{site.address}</p>
            {site.phones.map((phone) => (
              <p key={phone.href}>
                <a className={link} href={phone.href}>
                  {phone.label}
                </a>
              </p>
            ))}
            <p>
              <a className={link} href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          </address>
        </div>

        <div>
          <h2 className="eyebrow text-gold-300">
            Ми в соцмережах
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a className={link} href={site.instagram} rel="noopener">
                Instagram
              </a>
            </li>
            <li>
              <a className={link} href={site.facebook} rel="noopener">
                Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-navy-200 sm:px-8">
          © Туристична агенція «{site.name}», {site.city}
        </p>
      </div>
    </footer>
  );
}
