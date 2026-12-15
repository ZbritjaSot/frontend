import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { NewsletterSignup } from "@/features/public/NewsletterSignup";
import { SITE_EMAIL, SITE_TAGLINE } from "@/lib/site";

const link =
  "text-sm font-medium text-ivory/80 underline-offset-4 hover:text-ivory hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus";

const columns = [
  {
    title: "Zbulo",
    links: [
      { href: "/oferta", label: "Ofertat" },
      { href: "/fletushka", label: "Fletushkat" },
      { href: "/biznese", label: "Partnerët" },
      { href: "/24-7", label: "24/7" },
    ],
  },
  {
    title: "Informata",
    links: [
      { href: "/privatesia", label: "Privatësia" },
      { href: "/kushtet", label: "Kushtet" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest text-ivory [--color-focus:var(--color-lime)]">
      <div className="mx-auto w-full max-w-7xl px-5 pt-12 pb-6 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,22rem)] lg:gap-12">
          <div>
            <Wordmark tone="inverse" className="text-2xl" />
            <p className="mt-3 mb-0 max-w-xs text-sm leading-relaxed text-ivory/70">
              {SITE_TAGLINE}
            </p>
            <a href={`mailto:${SITE_EMAIL}`} className={`${link} mt-4 inline-flex`}>
              {SITE_EMAIL}
            </a>
          </div>
          <nav aria-label="Fundi i faqes" className="grid grid-cols-2 content-start gap-6">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="m-0 mb-4 text-xs font-bold tracking-[0.12em] text-ivory/50 uppercase">
                  {column.title}
                </p>
                <ul className="m-0 grid list-none gap-3 p-0">
                  {column.links.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className={link}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="md:col-span-2 md:max-w-sm lg:col-span-1">
            <NewsletterSignup variant="footer" />
          </div>
        </div>
        <p className="mt-10 mb-0 border-t border-ivory/10 pt-5 text-sm text-ivory/55 dark:border-white/10 dark:text-muted">
          © {new Date().getFullYear()} ZbritjaSot
        </p>
      </div>
    </footer>
  );
}
