"use client"

import React, { useRef } from "react"
import Link from "next/link"
import cn from "classnames"
import { social_links } from "@/data/static"
import ArrowUpRightIcon from "@/assets/svg/icons/arrow-up-right-15.svg"
import ShareFeedback from "@/components/Feedback/ShareFeedback"
import { FOOTER_FALLBACK, FooterContent, fullYearsSince } from "@/data/footerContent"
/*
  Footer · C "Big wordmark" (design/portfolio.pen → Components & assets →
  Footer · redesign explorations → C).
  Ink block: sign-off line on the left ("6 years" is an underlined link to
  /history) with Share feedback below it, Pages and Socials link groups on the
  right, the name set large and centred, then a © / Back to top bar at the
  bottom. The wordmark is sized in container units so it scales with the
  content width.
  The sign-off and the years come from Sanity's "Site settings" document;
  pages fetch them with getFooterContent() (src/data/siteSettings.ts).
*/

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"

const linkClass = cn(
  "inline-flex items-center gap-1.5 font-display text-[16px] font-medium underline-offset-4 hover:underline",
  focusRing
)

type FooterLink = { label: string; href: string; external?: boolean }

const groups: { title: string; links: FooterLink[] }[] = [
  {
    title: "Pages",
    links: [
      { label: "Writing", href: "/blog" },
      { label: "Projects", href: "/projects" },
    ],
  },
  {
    title: "Socials",
    links: [
      { label: "GitHub", href: social_links.github, external: true },
      { label: "LinkedIn", href: social_links.linkedin, external: true },
    ],
  },
]

const FooterAnchor = ({ label, href, external }: FooterLink) =>
  external ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={linkClass}
    >
      {label}
      <ArrowUpRightIcon aria-hidden="true" />
    </a>
  ) : (
    <Link href={href} className={linkClass}>
      {label}
    </Link>
  )

/** The page scrolls inside the root layout's wrapper, not the window. */
const scrollToTop = (from: HTMLElement | null) => {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth"

  let el = from?.parentElement ?? null
  while (el) {
    const { overflowY } = getComputedStyle(el)
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight
    ) {
      el.scrollTo({ top: 0, behavior })
      return
    }
    el = el.parentElement
  }
  window.scrollTo({ top: 0, behavior })
}

const DEFAULT_CONTENT: FooterContent = {
  signOff: FOOTER_FALLBACK.signOff,
  years: fullYearsSince(FOOTER_FALLBACK.careerStartDate) ?? 0,
}

const Footer = ({ content = DEFAULT_CONTENT }: { content?: FooterContent }) => {
  const ref = useRef<HTMLElement>(null)
  const { signOff, years } = content

  return (
    <footer ref={ref} className="overflow-hidden bg-ink text-white">
      {/* From md, same max width and gutters as the header, so their edges line up. */}
      <div className="@container mx-auto flex max-w-[1440px] flex-col gap-14 px-6 pt-16 pb-10 md:gap-24 md:px-12 md:pt-28 md:pb-16 lg:px-16 xl:px-[120px]">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="max-w-[330px] font-display text-[18px] font-light leading-[1.25] md:text-[22px]">
              {signOff}{" "}
              {/* Highlighted: links to the site's version history. */}
              <Link
                href="/history"
                className={cn(
                  "whitespace-nowrap underline decoration-2 underline-offset-[6px] hover:decoration-white/60",
                  focusRing
                )}
              >
                {years} {years === 1 ? "year" : "years"}
              </Link>
            </p>
            <ShareFeedback />
          </div>

          <nav aria-label="Footer" className="flex gap-16 md:gap-24">
            {groups.map(({ title, links }) => (
              <div key={title} className="flex flex-col gap-5">
                <h2 className="font-code text-[12px] font-medium uppercase tracking-[0.08em] text-white/55">
                  {title}
                </h2>
                <ul className="flex flex-col gap-4">
                  {links.map((link) => (
                    <li key={link.label}>
                      <FooterAnchor {...link} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/*
          Sized as a share of the content width so it never overflows.
          The letters sit 0.133em below the top of the line box and the "y"
          tail hangs 0.047em below it; the margins cancel both so the visible
          space above and below the name equals the footer's gap (56px, 96px
          from md).
        */}
        <p
          aria-hidden="true"
          className="-mt-[0.133em] mb-[0.047em] whitespace-nowrap text-center font-display text-[11cqw] font-bold leading-none tracking-[-0.04em] md:text-[9cqw]"
        >
          Victory Nwani
        </p>

        {/* Same space above (pt) and below (the footer's pb) the bar's text. */}
        <div className="flex items-start justify-between border-t border-white/20 pt-10 font-code text-[13px] md:pt-16 text-white/60">
          <p suppressHydrationWarning>© {new Date().getFullYear()}</p>
          <button
            type="button"
            onClick={() => scrollToTop(ref.current)}
            className={cn("cursor-pointer hover:text-white", focusRing)}
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  )
}

export default Footer
