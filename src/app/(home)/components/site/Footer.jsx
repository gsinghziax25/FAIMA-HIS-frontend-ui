import Link from "next/link";
import { Logo } from "./Logo";
import { aiLinks, industryLinks, platformLinks, productLinks } from "./navData";
import { SmartLink } from "./SmartLink";

const columns = [
  { title: "Platform", links: platformLinks.slice(0, 4) },
  { title: "Products", links: productLinks.slice(0, 6) },
  { title: "AI Features", links: aiLinks },
  { title: "Industries", links: industryLinks.slice(0, 5) },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about", id: "footer-about" },
      { label: "Careers", to: "/about", hash: "careers", id: "footer-careers" },
      { label: "Contact", to: "/book-demo", id: "footer-contact" },
      { label: "Pricing", to: "/pricing", id: "footer-pricing" },
    ],
  },
  {
    title: "Resources & Support",
    links: [
      { label: "Book a Demo", to: "/book-demo", id: "footer-book-demo" },
      { label: "Talk to an Expert", to: "/book-demo", hash: "expert", id: "footer-expert" },
      { label: "Sign In", to: "/login", id: "footer-signin" },
      { label: "Implementation", to: "/pricing", hash: "services", id: "footer-implementation" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="surface-dark border-t border-white/10">
      <div className="container-x py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_3fr]">
          <div className="max-w-sm">
            <div className="inline-flex p-3">
              <Logo />
            </div>
            <p className="mt-5 text-sm leading-relaxed text-white/60">
              FAIMA is an AI-powered healthcare technology platform connecting hospital operations,
              clinical workflows, patient engagement and enterprise management in one intelligent
              ecosystem.
            </p>
            <div className="mt-5 space-y-1 text-sm text-white/70">
              <a href="mailto:saleh.alsayari@focuscoltd.com" className="block hover:text-white">
                saleh.alsayari@focuscoltd.com
              </a>
              <a href="tel:+966549801399" className="block hover:text-white">
                +966 54 980 1399
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-semibold tracking-[0.18em] text-white/45 uppercase">
                  {col.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <SmartLink
                        to={l.to}
                        hash={"hash" in l ? l.hash : undefined}
                        id={l.id}
                        className="text-sm text-white/65 transition-colors hover:text-white"
                      >
                        {l.label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FAIMA. Hospital Management System AI.</p>
          <div className="flex gap-6">
            {/* <SmartLink id="footer-privacy" to="/terms-conditions" hash="privacy" className="hover:text-white/80">
              Privacy
            </SmartLink> */}
            <Link href={'/privacy-policy'} target="_blank" rel="noopener noreferrer">Privacy</Link>
            <Link href={'/terms-conditions'} target="_blank" rel="noopener noreferrer">Terms</Link>
            {/* <SmartLink id="footer-terms" to="/terms-condition" hash="terms" className="hover:text-white/80">
              Terms
            </SmartLink> */}
            <SmartLink id="footer-contact-bottom" to="/book-demo" className="hover:text-white/80">
              Contact
            </SmartLink>
          </div>
        </div>
      </div>
    </footer>
  );
}