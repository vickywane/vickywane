"use client"

import React, { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import cn from "classnames"
import {
  FiArrowDown,
  FiArrowRight,
  FiArrowUpRight,
  FiSliders,
} from "react-icons/fi"
import { BlogArticle, countLabel, groupByYear } from "./articles"
import { ArticleLink, focusRing, TagList } from "./shared"

/** Years shown before "Show older articles". */
const YEARS_SHOWN = 3

/*
  Desktop: hovering or focusing a row turns the title teal, fills the arrow and
  opens the excerpt. The date and arrow are centred by two flexible spacers;
  the top one closes with the hover, so they slide up as the row grows.
*/
const Spacer = ({ closes = false }: { closes?: boolean }) => (
  <span
    className={cn(
      "grow",
      closes &&
        "transition-[flex-grow] duration-200 ease-out group-focus-within:grow-0 group-hover:grow-0 motion-reduce:transition-none",
    )}
  />
)

const ArticleRow = ({ article }: { article: BlogArticle }) => {
  const Arrow = article.isExternal ? FiArrowUpRight : FiArrowRight

  return (
    <li className="group relative flex flex-col gap-1.5 border-b border-hairline pt-4 pb-[15px] lg:flex-row lg:gap-5 lg:pt-[18px] lg:pb-[17px]">
      <div className="flex shrink-0 flex-col lg:w-[62px]">
        <Spacer closes />
        <time
          dateTime={article.date}
          className="font-code text-[13px] leading-[1.4] text-body lg:text-[14px] lg:leading-[1.8]"
        >
          {article.day}
        </time>
        <Spacer />
      </div>

      <div className="min-w-0 flex-1 lg:self-center">
        <div className="flex flex-col gap-2">
          <h4 className="font-display text-[18px] leading-[1.35] font-medium text-ink transition-colors lg:text-[19px] lg:group-focus-within:text-dark-teal lg:group-hover:text-dark-teal">
            <ArticleLink
              article={article}
              className="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-dark-teal"
            >
              {article.title}
            </ArticleLink>
          </h4>
          <TagList tags={article.tags} />
        </div>

        {article.excerpt && (
          <div className="hidden grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr] motion-reduce:transition-none lg:grid">
            <div className="overflow-hidden">
              <p className="mt-2 line-clamp-2 font-body text-[15px] leading-[1.55] text-body">
                {article.excerpt}
              </p>
            </div>
          </div>
        )}
      </div>

      <div aria-hidden="true" className="hidden shrink-0 flex-col lg:flex">
        <Spacer closes />
        <span className="flex size-10 items-center justify-center border border-ink bg-white text-ink transition-colors group-focus-within:bg-ink group-focus-within:text-white group-hover:bg-ink group-hover:text-white">
          <Arrow size={18} />
        </span>
        <Spacer />
      </div>
    </li>
  )
}

interface ArchiveListProps {
  title: string
  articles: BlogArticle[]
  /** A filtered list shows every year at once. */
  isFiltered: boolean
  onOpenFilters: () => void
  onClearFilters: () => void
}

const ArchiveList = ({
  title,
  articles,
  isFiltered,
  onOpenFilters,
  onClearFilters,
}: ArchiveListProps) => {
  const [showOlder, setShowOlder] = useState(false)
  const [scrolledYear, setScrolledYear] = useState<number | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const groups = groupByYear(articles)
  const hidden = isFiltered || showOlder ? [] : groups.slice(YEARS_SHOWN)
  const shown = groups.slice(0, groups.length - hidden.length)
  const hiddenCount = hidden.reduce(
    (sum, { articles }) => sum + articles.length,
    0,
  )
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

  const goToYear = (year: number, options?: ScrollIntoViewOptions) => {
    const section = listRef.current?.querySelector(`[data-year="${year}"]`)
    section?.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true })
    if (options) section?.scrollIntoView(options)
  }

  const onYearClick = (year: number) => {
    if (hidden.some(group => group.year === year)) {
      flushSync(() => setShowOlder(true))
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    goToYear(year, { behavior: reduce ? "auto" : "smooth" })
  }

  const onShowOlder = () => {
    flushSync(() => setShowOlder(true))
    goToYear(hidden[0].year)
  }

  return (
    <div
      ref={listRef}
      className="flex min-w-0 flex-1 flex-col gap-10 lg:gap-12"
    >
      <div className="flex items-center justify-between gap-4 lg:min-h-11">
        <h2 className="font-display text-[28px] leading-[1.25] font-medium text-dark-teal">
          {title}
        </h2>

        <button
          type="button"
          aria-haspopup="dialog"
          onClick={onOpenFilters}
          className={cn(
            "relative flex h-9 shrink-0 cursor-pointer items-center gap-2 border border-ink px-[9px] font-display text-[14px] font-medium text-ink after:absolute after:-inset-1 lg:hidden",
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
                    "h-[42px] cursor-pointer border-l border-ink px-3.5 font-display text-[15px] transition-colors first:border-l-0",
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
          className="scroll-mt-[93px] lg:scroll-mt-[120px]"
        >
          <div className="flex items-end justify-between border-b-2 border-ink pb-2.5">
            <h3
              id={`articles-${year}`}
              tabIndex={-1}
              className="font-display text-[32px] leading-[1.1] font-bold tracking-[-0.02em] text-ink outline-none lg:text-[40px]"
            >
              {year}
            </h3>
            <p className="font-display text-[15px] leading-5 text-body">
              {countLabel(articles.length)}
            </p>
          </div>
          <ul>
            {articles.map(article => (
              <ArticleRow key={article.id} article={article} />
            ))}
          </ul>
        </section>
      ))}

      {hidden.length > 0 && (
        <button
          type="button"
          onClick={onShowOlder}
          className={cn(
            "flex h-[52px] w-full cursor-pointer items-center justify-center gap-3 border border-ink font-display text-[15px] font-medium text-ink transition-colors hover:bg-ink hover:text-white lg:h-[60px] lg:text-[17px]",
            focusRing,
          )}
        >
          Show {hiddenCount} older {hiddenCount === 1 ? "article" : "articles"},{" "}
          {hidden.length > 1 && `${hidden[0].year} to `}
          {hidden[hidden.length - 1].year}
          <FiArrowDown size={18} aria-hidden="true" />
        </button>
      )}

      {articles.length === 0 && (
        <div className="font-display text-[16px] text-body">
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
