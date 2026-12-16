import React from "react";
import Link from "next/link";
import { LinkedIn, XTwitter, YouTube } from "@/components/icons";

export default function CtaFooter() {
  return (
    <>
      {/* Footer */}
      <footer className="mt-20 bg-white text-ink md:mt-32">
        {/* Main footer */}
        <div className="mx-auto max-w-7xl border-t border-line-soft px-5 pt-16 md:px-8 md:pt-20">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-14">
            {/* Brand + newsletter */}
            <div>
              <Link href="/" className="inline-flex items-center" aria-label="Africa Civic Commons home">
                <img
                  loading="lazy"
                  decoding="async"
                  src="/media/logo-wide.png"
                  alt="Africa Civic Commons"
                  width={1024}
                  height={495}
                  className="h-16 w-40 object-contain brightness-0"
                />
              </Link>
              <p className="mt-5 max-w-sm text-base leading-7 text-steel">
                Free civic learning on mining, public money and local government. Starting in Ghana, with
                pilots in the DR Congo, Zambia and Zimbabwe.
              </p>

              <form action="/api/newsletter" method="post" className="mt-8 max-w-sm">
                <label
                  htmlFor="footer-email"
                  className="text-xs font-semibold uppercase tracking-[0.16em] text-steel-muted"
                >
                  Stay informed
                </label>
                <div className="mt-3 flex gap-2">
                  <input
                    id="footer-email"
                    type="email"
                    name="email"
                    required
                    placeholder="you@example.com"
                    className="min-w-0 flex-1 rounded-xs border border-line-soft bg-surface px-5 py-3 text-sm text-ink placeholder:text-steel-faint focus:border-forest focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xs bg-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-forest-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    Subscribe
                  </button>
                </div>
                <p className="mt-2 text-xs text-steel-muted">New courses and civic explainers. No spam.</p>
              </form>
            </div>

            {/* Learn */}
            <nav aria-label="Learn">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-steel-muted">Learn</h2>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <Link href="/courses" className="transition-colors hover:text-forest">
                    All courses
                  </Link>
                </li>
                <li>
                  <Link href="/#how" className="transition-colors hover:text-forest">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="/#impact" className="transition-colors hover:text-forest">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="transition-colors hover:text-forest">
                    Create account
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition-colors hover:text-forest">
                    Sign in
                  </Link>
                </li>
              </ul>
            </nav>

            {/* Connect */}
            <nav aria-label="Connect">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-steel-muted">Connect</h2>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <a
                    href="mailto:support@centerforgovernance.org"
                    className="transition-colors hover:text-forest"
                  >
                    support@centerforgovernance.org
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 transition-colors hover:text-forest"
                  >
                    <XTwitter className="h-5 w-5" aria-hidden="true" />X (Twitter)
                  </a>
                </li>
                <li>
                  <a
                    href="https://linkedin.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 transition-colors hover:text-forest"
                  >
                    <LinkedIn className="h-5 w-5" aria-hidden="true" />
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://youtube.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 transition-colors hover:text-forest"
                  >
                    <YouTube className="h-5 w-5" aria-hidden="true" />
                    YouTube
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          {/* Bottom bar */}
          <div className="mt-14 flex flex-col gap-4 border-t border-line-soft py-6 text-sm text-steel-muted md:mt-16 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} Africa Civic Commons. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/terms" className="transition-colors hover:text-forest">
                Terms of Service
              </Link>
              <Link href="/privacy" className="transition-colors hover:text-forest">
                Privacy Policy
              </Link>
              <a
                href="#top"
                className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-forest"
              >
                Back to top
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="h-8 md:h-10" />
      </footer>
    </>
  );
}
