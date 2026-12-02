"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import cn from "classnames"
import { hero_section_links } from "@/data/static"

interface HeroSectionNavProps {
  className?: string
  /** "menu" lays the links out as full-width rows for the mobile header menu. */
  variant?: "hero" | "menu"
  /** Labels of links to leave out, e.g. "About" in the header menu. */
  exclude?: string[]
  /** Called after a link is followed, e.g. to close the menu. */
  onNavigate?: () => void
}

// The hero is the "About" section. It only counts as active while it sits at
// the top of the viewport, so it switches off as soon as the user scrolls away.
const ABOUT_TARGET = "about"
const ABOUT_SCROLL_TOLERANCE = 48

/*
  About scrolls to the hero; every other link opens its own page, so the list
  never depends on which (feature-flagged) Home sections are rendered.
*/
const HeroSectionNav = ({
  className,
  variant = "hero",
  exclude = [],
  onNavigate,
}: HeroSectionNavProps) => {
  const pathname = usePathname()
  const links = hero_section_links.filter(link => !exclude.includes(link.label))

  // Starts on: Home opens with the hero at the top, and this avoids a flash.
  const [isAboutActive, setIsAboutActive] = useState(true)

  // Track whether the hero (About) is still at the top of the viewport.
  useEffect(() => {
    const hero = document.getElementById(ABOUT_TARGET)
    if (!hero) {
      setIsAboutActive(false)
      return
    }

    let frame = 0
    const syncAbout = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        // Clicking "About" scrolls the hero to its scroll-margin-top, so measure
        // from there: once the hero moves a little above that line, it's off.
        const offset = parseFloat(getComputedStyle(hero).scrollMarginTop) || 0
        const top = hero.getBoundingClientRect().top
        setIsAboutActive(top >= offset - ABOUT_SCROLL_TOLERANCE)
      })
    }
    syncAbout()
    // capture: the page may scroll inside a nested container, not the window
    window.addEventListener("scroll", syncAbout, {
      capture: true,
      passive: true,
    })
    window.addEventListener("resize", syncAbout)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", syncAbout, { capture: true })
      window.removeEventListener("resize", syncAbout)
    }
  }, [])

  const handleClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    target?: string
  ) => {
    onNavigate?.()
    if (!target) return
    const section = document.getElementById(target)
    // Not on the home page: let the link navigate to "/#target".
    if (!section) return

    event.preventDefault()

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    section.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    })
    window.history.replaceState(null, "", `#${target}`)
  }

  const isMenu = variant === "menu"

  return (
    <nav aria-label="Page sections" className={className}>
      <ul className={cn("flex flex-col", !isMenu && "lg:gap-1 lg:py-6")}>
        {links.map(({ label, href, target }) => {
          // Page links are active on their page (and its sub-pages).
          const isOnPage =
            !target && !!pathname && (pathname === href || pathname.startsWith(`${href}/`))
          const isActive = target ? isAboutActive : isOnPage

          return (
            <li
              key={label}
              className={cn(isMenu && "border-b border-hairline last:border-b-0")}
            >
              <Link
                href={href}
                aria-current={
                  isOnPage ? "page" : isActive ? "location" : undefined
                }
                onClick={event => handleClick(event, target)}
                className={cn(
                  "group flex items-center gap-4 py-[13px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-teal",
                  isMenu ? "w-full" : "w-fit lg:py-2.5"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-0.5 transition-[width,background-color] duration-200 ease-out-snappy motion-reduce:transition-none",
                    "group-hover:w-16 group-hover:bg-dark-teal group-focus-visible:w-16 group-focus-visible:bg-dark-teal",
                    isActive ? "w-16 bg-dark-teal" : "w-8 bg-ink"
                  )}
                />
                <span
                  className={cn(
                    "type-label transition-colors group-hover:text-dark-teal group-focus-visible:text-dark-teal",
                    isActive ? "text-dark-teal" : "text-body"
                  )}
                >
                  {label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default HeroSectionNav
