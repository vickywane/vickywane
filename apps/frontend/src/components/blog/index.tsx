"use client"

import React, {
  Suspense,
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useSearchParams } from "next/navigation"
import cn from "classnames"
import ArchiveList from "./ArchiveList"
import CompaniesTicker from "./CompaniesTicker"
import DesktopSearch from "./DesktopSearch"
import FeaturedArticle from "./FeaturedArticle"
import { Filters, FiltersDialog } from "./Filters"
import MobileSearch from "./MobileSearch"
import { CompanyLinks } from "./publishers"
import {
  BlogFilters,
  BlogIndexData,
  filterArticles,
  getPublisherOptions,
  getTopicOptions,
  hasFilters,
  isSearchable,
  NO_FILTERS,
  searchArticles,
} from "./articles"
import { container } from "./shared"
import { FilterClick, trackFilter } from "./tracking"
import { readFilters, writeFilters } from "./urlFilters"

/**
 * Reports the address when the page opens and whenever it changes. A component
 * of its own because useSearchParams leaves everything up to the nearest
 * Suspense out of the prerendered page.
 */
const AddressListener = ({ onChange }: { onChange: () => void }) => {
  const params = useSearchParams()
  const report = useEffectEvent(onChange)
  useLayoutEffect(() => report(), [params])

  return null
}

/*
  /blog (design/portfolio.pen → Live Site (Blog)). Search and filters run in the
  browser on the articles the page was rendered with, and are kept in the
  address.
*/
interface BlogIndexProps extends BlogIndexData {
  companyLinks: CompanyLinks
}

const BlogIndex = ({ companyLinks, ...data }: BlogIndexProps) => {
  const { articles, categories, featured } = data
  const [filters, setFilters] = useState(NO_FILTERS)
  // What is typed in the search. The list follows `filters.query`: on desktop
  // once the reader picks a result, on mobile while they type.
  const [query, setQuery] = useState("")
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false)
  const [areFiltersOpen, setAreFiltersOpen] = useState(false)
  const [openAt, setOpenAt] = useState<{ year: number } | null>(null)
  /** The part of the address the page already shows. */
  const shownSearch = useRef("")
  const bodyRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const publishers = useMemo(() => getPublisherOptions(articles), [articles])
  const topics = useMemo(() => getTopicOptions(articles), [articles])
  const results = useMemo(() => searchArticles(data, query), [data, query])
  const filtered = useMemo(
    () => filterArticles(articles, filters, categories),
    [articles, filters, categories],
  )

  /** Shows the filters in an address that was opened, such as a shared link. */
  const applyAddress = () => {
    const { search } = window.location
    if (search === shownSearch.current) return
    shownSearch.current = search

    const { filters, year } = readFilters(search, {
      categories,
      publishers,
      topics,
    })
    setFilters(filters)
    setQuery(filters.query)
    setOpenAt(year ? { year } : null)
    if (!year && hasFilters(filters)) scrollToBody()
  }

  /** Replaces the address, so Back still leaves the page in one step. */
  const updateAddress = (filters: BlogFilters, year: number | null = null) => {
    const { pathname, search, hash } = window.location
    const next = writeFilters(search, { filters, year })
    window.history.replaceState(null, "", `${pathname}${next}${hash}`)
    shownSearch.current = window.location.search
  }

  // After the hero has shrunk back.
  const scrollToBody = () =>
    requestAnimationFrame(() => bodyRef.current?.scrollIntoView())

  const closeFilters = useCallback(() => setAreFiltersOpen(false), [])

  const changeFilters = (next: BlogFilters, click?: FilterClick) => {
    setFilters(next)
    updateAddress(next)
    if (click) trackFilter(click)
    // The sidebar's "All articles" resets the search with everything else.
    if (!next.query) setQuery("")
  }

  const changeQuery = (value: string) => {
    setQuery(value)
    // Emptying the field drops the search from the list too.
    if (!value && filters.query) changeFilters({ ...filters, query: "" })
  }

  const changeMobileQuery = (value: string) => {
    setQuery(value)
    const next = isSearchable(value) ? value.trim() : ""
    if (next !== filters.query) setFilters({ ...filters, query: next })
  }

  /** Saves and counts a mobile search once, not for every letter. */
  const saveMobileSearch = () => {
    const saved = new URLSearchParams(shownSearch.current).get("q") ?? ""
    if (filters.query === saved) return
    updateAddress(filters)
    if (filters.query) trackFilter({ type: "search", value: filters.query })
  }

  const cancelMobileSearch = () => {
    setIsMobileSearchOpen(false)
    changeFilters({ ...filters, query: "" })
  }

  /**
   * The sidebar follows the reader down the list, so a filter picked there
   * goes back to the first result. The sidebar itself doesn't move.
   */
  const changeSidebarFilters = (next: BlogFilters, click: FilterClick) => {
    changeFilters(next, click)
    requestAnimationFrame(() => {
      const list = listRef.current
      if (!list) return
      const headerHeight = parseFloat(getComputedStyle(list).scrollMarginTop)
      if (list.getBoundingClientRect().top < headerHeight) list.scrollIntoView()
    })
  }

  /** Swaps the list for a search result and brings it into view. */
  const showInList = (next: Partial<BlogFilters>, click: FilterClick) => {
    changeFilters({ ...NO_FILTERS, ...next }, click)
    scrollToBody()
  }

  const names = [
    ...categories.filter(({ id }) => filters.categories.includes(id)),
    ...publishers.filter(({ id }) => filters.publishers.includes(id)),
    ...topics.filter(({ id }) => filters.topics.includes(id)),
  ].map(({ name }) => name)
  if (filters.query) names.push(`“${filters.query}”`)

  const title =
    names.length === 0
      ? "All articles"
      : names.length === 1
        ? names[0]
        : "Filtered articles"

  const isTyping = query.length > 0
  const isMobileSearch = isMobileSearchOpen || filters.query.length > 0
  const filterProps = {
    total: articles.length,
    categories,
    publishers,
    topics,
    filters,
    onChange: changeFilters,
  }

  return (
    <main className="bg-white">
      <Suspense fallback={null}>
        <AddressListener onChange={applyAddress} />
      </Suspense>

      <div className="bg-cream">
        {/* The page starts at the search; the heading is for screen readers. */}
        <h1 className="sr-only">Blog</h1>

        <DesktopSearch
          query={query}
          onQueryChange={changeQuery}
          results={results}
          onTopic={id =>
            showInList({ topics: [id] }, { type: "topic", value: id })
          }
          onPublisher={id =>
            showInList(
              { query: query.trim(), publishers: [id] },
              { type: "company", value: id },
            )
          }
        />
        <MobileSearch
          query={query}
          onQueryChange={changeMobileQuery}
          isActive={isMobileSearch}
          onOpen={() => setIsMobileSearchOpen(true)}
          onDone={saveMobileSearch}
          onCancel={cancelMobileSearch}
        />
        <div
          className={cn(
            container,
            "flex-col gap-7 pt-[18px] pb-10 lg:flex lg:gap-12 lg:pt-12",
            isTyping ? "lg:pb-[72px]" : "lg:pb-24",
            // Hidden, it brings the list with the results up to the search.
            isMobileSearch ? "hidden" : "flex",
          )}
        >
          {featured && <FeaturedArticle article={featured} />}
          {!isTyping && <CompaniesTicker links={companyLinks} />}
        </div>
      </div>

      <div
        ref={bodyRef}
        className={cn(
          container,
          "flex scroll-mt-[69px] gap-16 pt-8 pb-16 md:scroll-mt-24 lg:pt-14 lg:pb-28",
        )}
      >
        {/*
          Stays below the site header, and scrolls by itself once expanded
          filters are taller than the screen. It reaches past the filters on
          both sides, for their focus rings and for the scrollbar.
        */}
        <aside
          aria-label="Filter articles"
          className="sticky top-24 -mr-6 -ml-1.5 hidden max-h-[calc(100vh-96px)] w-[286px] shrink-0 self-start overflow-y-auto pt-[11px] pb-3 pl-1.5 [scrollbar-color:var(--color-hairline)_transparent] [scrollbar-width:thin] lg:block"
        >
          <div className="w-64">
            <Filters {...filterProps} onChange={changeSidebarFilters} />
          </div>
        </aside>

        <div ref={listRef} className="min-w-0 flex-1 scroll-mt-24">
          <ArchiveList
            title={title}
            articles={filtered}
            isFiltered={hasFilters(filters)}
            onOpenFilters={() => setAreFiltersOpen(true)}
            openAt={openAt}
            onYear={year => {
              updateAddress(filters, year)
              trackFilter({ type: "year", value: String(year) })
            }}
            onClearFilters={() =>
              changeFilters(NO_FILTERS, { type: "category", value: "all" })
            }
          />
        </div>
      </div>

      <FiltersDialog
        {...filterProps}
        isOpen={areFiltersOpen}
        onClose={closeFilters}
        resultCount={filtered.length}
      />
    </main>
  )
}

export default BlogIndex
