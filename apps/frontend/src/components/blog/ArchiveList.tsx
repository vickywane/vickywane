"use client"

import React, { useEffect, useEffectEvent, useRef, useState } from "react"
import { flushSync } from "react-dom"
import cn from "classnames"
import { FiChevronDown, FiSliders } from "react-icons/fi"
import ArticleRow from "./ArticleRow"
import { BlogArticle, groupByYear } from "./articles"
import { focusRing } from "./shared"

/** Years shown at first. Scrolling to the end of the list adds the next one. */
const YEARS_SHOWN = 3

interface ArchiveListProps {
  title: string
  articles: BlogArticle[]
  /** A filtered list shows every year at once. */
  isFiltered: boolean
  /** The year in the page address. A new object scrolls to it again. */
  openAt: { year: number } | null
  onYear: (year: number) => void
  onOpenFilters: () => void
  onClearFilters: () => void
}

const ArchiveList = ({
  title,
  articles,
  isFiltered,
  openAt,
  onYear,
  onOpenFilters,
  onClearFilters,
}: ArchiveListProps) => {
  const [yearsShown, setYearsShown] = useState(YEARS_SHOWN)
  // Kept with the list it was made for: new results open every year again.
  const [closed, setClosed] = useState({ articles, years: [] as number[] })
  const [scrolledYear, setScrolledYear] = useState<number | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const groups = groupByYear(articles)
  const shown = isFiltered ? groups : groups.slice(0, yearsShown)
  const hasMore = shown.length < groups.length
  const closedYears = closed.articles === articles ? closed.years : []
  // A filter can remove the year that was scrolled to.
  const currentYear = groups.some(({ year }) => year === scrolledYear)
    ? scrolledYear
    : groups[0]?.year
  const shownYears = shown.map(({ year }) => year).join()

  // The current year is the last one whose heading has passed the middle of
  // the screen's top half.
  useEffect(() => {
    const sections = [
      ...(listRef.current?.querySelectorAll<HTMLElement>("[data-year]") ?? []),
    ]
    const update = () => {
      const line = window.innerHeight / 4
      const passed = sections.filter(
        section => section.getBoundingClientRect().top <= line,
      )
      const section = passed[passed.length - 1] ?? sections[0]
      setScrolledYear(section ? Number(section.dataset.year) : null)
    }

    update()
    // Captured: the page scrolls inside the root layout's wrapper.
    document.addEventListener("scroll", update, {
      capture: true,
      passive: true,
    })
    return () => document.removeEventListener("scroll", update, true)
  }, [shownYears])

  // Watches again after each year, in case the end is still on screen.
  useEffect(() => {
    if (!hasMore || !endRef.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setYearsShown(yearsShown + 1)
    })
    observer.observe(endRef.current)
    return () => observer.disconnect()
  }, [hasMore, yearsShown])

  const findSection = (year: number) =>
    listRef.current?.querySelector<HTMLElement>(`[data-year="${year}"]`)

  const openYearList = (year: number) =>
    setClosed({ articles, years: closedYears.filter(item => item !== year) })

  const toggleYear = (year: number) => {
    if (closedYears.includes(year)) return openYearList(year)

    flushSync(() => setClosed({ articles, years: [...closedYears, year] }))
    // Closed from halfway down its list: keep the heading where it was stuck.
    const section = findSection(year)
    if (!section) return
    const headerHeight = parseFloat(getComputedStyle(section).scrollMarginTop)
    if (section.getBoundingClientRect().top < headerHeight) {
      section.scrollIntoView()
    }
  }

  /**
   * Scrolls to a year and opens its list. One that isn't shown yet brings all
   * the others along, so the page is long enough for it to reach the top.
   */
  const goToYear = (year: number, behavior: ScrollBehavior) => {
    const index = groups.findIndex(group => group.year === year)
    flushSync(() => {
      if (index >= shown.length) setYearsShown(groups.length)
      if (closedYears.includes(year)) openYearList(year)
    })

    const section = findSection(year)
    // Skips the slide of a list that just opened: the page has to be at its
    // full height for the year to reach the top.
    section
      ?.querySelector(`#articles-${year}-list`)
      ?.getAnimations?.()
      .forEach(animation => animation.finish())
    section?.scrollIntoView({ behavior })
    return section
  }

  const onYearClick = (year: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    goToYear(year, reduce ? "auto" : "smooth")
      ?.querySelector<HTMLElement>("h3 button")
      ?.focus({ preventScroll: true })
    onYear(year)
  }

  const openYear = useEffectEvent((year: number) => goToYear(year, "auto"))
  useEffect(() => {
    if (!openAt) return
    const frame = requestAnimationFrame(() => openYear(openAt.year))
    return () => cancelAnimationFrame(frame)
  }, [openAt])

  return (
    <div ref={listRef} className="relative flex flex-col gap-10 lg:gap-12">
      <div className="flex items-center justify-between gap-4 lg:min-h-11">
        <h2 className="font-display text-[20px] leading-[1.25] lg:text-[24px] font-medium text-dark-teal">
          {title}
        </h2>

        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onOpenFilters}
          className={cn(
            "relative flex h-9 shrink-0 cursor-pointer items-center gap-2 border-[0.5px] border-ink px-[9px] font-display text-[13px] font-medium text-ink after:absolute after:-inset-1 lg:hidden",
            focusRing,
          )}
        >
          <FiSliders size={16} aria-hidden="true" />
          Filter
        </button>

        {groups.length > 0 && (
          <nav
            aria-label="Jump to year"
            className="hidden shrink-0 border border-ink lg:flex"
          >
            {groups.map(({ year }) => {
              const isCurrent = year === currentYear

              return (
                <button
                  key={year}
                  type="button"
                  aria-current={isCurrent || undefined}
                  onClick={() => onYearClick(year)}
                  className={cn(
                    "h-8 cursor-pointer border-l border-ink px-2.5 font-display text-[12px] transition-colors first:border-l-0",
                    isCurrent
                      ? "bg-ink font-medium text-white"
                      : "text-ink hover:bg-cream",
                    focusRing,
                  )}
                >
                  {year}
                </button>
              )
            })}
          </nav>
        )}
      </div>

      {shown.map(({ year, articles }) => (
        <section
          key={year}
          data-year={year}
          aria-labelledby={`articles-${year}`}
          className="-mt-4 scroll-mt-[69px] md:scroll-mt-24"
        >
          {/* Stays below the site header until the next year pushes it away. */}
          <h3
            id={`articles-${year}`}
            className="sticky top-[69px] z-10 border-b border-ink lg:border-b-2 bg-white font-display text-[18px] leading-[1.1] font-bold tracking-[-0.02em] text-ink md:top-24 lg:text-[20px]"
          >
            <button
              type="button"
              aria-expanded={!closedYears.includes(year)}
              aria-controls={`articles-${year}-list`}
              onClick={() => toggleYear(year)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between pt-4 pb-2.5 text-left",
                focusRing,
              )}
            >
              {year}
              <FiChevronDown
                size={18}
                aria-hidden="true"
                className={cn(
                  "transition-transform duration-300 ease-out motion-reduce:transition-none",
                  !closedYears.includes(year) && "rotate-180",
                )}
              />
            </button>
          </h3>
          {/* Slides by growing its only grid row; `inert` keeps a closed list
              away from the keyboard and screen readers. */}
          <div
            id={`articles-${year}-list`}
            inert={closedYears.includes(year)}
            className={cn(
              "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
              closedYears.includes(year)
                ? "grid-rows-[0fr]"
                : "grid-rows-[1fr]",
            )}
          >
            {/* Wider than the rows, so it doesn't cut off their focus ring. */}
            <ul className="-mx-1 min-h-0 overflow-clip px-1">
              {articles.map(article => (
                <ArticleRow key={article.id} article={article} source="list" />
              ))}
            </ul>
          </div>
        </section>
      ))}

      {/* Tall, so the next year is there before the reader reaches the end. */}
      {hasMore && (
        <div
          ref={endRef}
          aria-hidden="true"
          data-testid="list-end"
          className="pointer-events-none absolute bottom-0 h-[600px] w-px"
        />
      )}

      {articles.length === 0 && (
        <div className="font-display text-[14px] text-body">
          <p>No articles match these filters.</p>
          <button
            type="button"
            onClick={onClearFilters}
            className={cn(
              "mt-3 h-11 cursor-pointer font-medium text-dark-teal",
              focusRing,
            )}
          >
            Show all articles
          </button>
        </div>
      )}
    </div>
  )
}

export default ArchiveList
