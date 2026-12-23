"use client"

import React, { useCallback, useMemo, useRef, useState } from "react"
import cn from "classnames"
import ArchiveList from "./ArchiveList"
import CompaniesTicker from "./CompaniesTicker"
import DesktopSearch from "./DesktopSearch"
import FeaturedArticle from "./FeaturedArticle"
import { Filters, FiltersDialog } from "./Filters"
import MobileSearch from "./MobileSearch"
import {
  BlogFilters,
  BlogIndexData,
  filterArticles,
  getPublisherOptions,
  getTopicOptions,
  hasFilters,
  NO_FILTERS,
  searchArticles,
} from "./articles"
import { container } from "./shared"

/*
  /blog (Figma → Live Site (Blog)). Search and filters run in the browser on
  the articles the page was rendered with.
*/
const BlogIndex = (data: BlogIndexData) => {
  const { articles, categories, featured } = data
  const [filters, setFilters] = useState(NO_FILTERS)
  // What is typed in the search. The list only follows it once the reader
  // asks for the results, as `filters.query`.
  const [query, setQuery] = useState("")
  const [openDialog, setOpenDialog] = useState<"search" | "filters" | null>(
    null,
  )
  const bodyRef = useRef<HTMLDivElement>(null)

  const publishers = useMemo(() => getPublisherOptions(articles), [articles])
  const topics = useMemo(() => getTopicOptions(articles), [articles])
  const results = useMemo(() => searchArticles(data, query), [data, query])
  const filtered = useMemo(
    () => filterArticles(articles, filters, categories),
    [articles, filters, categories],
  )

  const closeFilters = useCallback(() => setOpenDialog(null), [])

  const cancelSearch = useCallback(() => {
    setOpenDialog(null)
    setQuery(filters.query)
  }, [filters.query])

  const changeQuery = (value: string) => {
    setQuery(value)
    // Emptying the field drops the search from the list too.
    if (!value) setFilters(current => ({ ...current, query: "" }))
  }

  // The sidebar's "All articles" resets the search with everything else.
  const changeFilters = (next: BlogFilters) => {
    setFilters(next)
    if (!next.query) setQuery("")
  }

  /** Swaps the list for a search result and brings it into view. */
  const showInList = (next: Partial<BlogFilters>) => {
    changeFilters({ ...NO_FILTERS, ...next })
    setOpenDialog(null)
    // After the dialog closes and the hero has shrunk back.
    requestAnimationFrame(() => bodyRef.current?.scrollIntoView())
  }

  const names = [
    ...categories.filter(({ id }) => id === filters.category),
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
  const search = {
    query,
    onQueryChange: changeQuery,
    total: articles.length,
    results,
    onTopic: (id: string) => showInList({ topics: [id] }),
  }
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
      <div className="bg-cream">
        <div
          className={cn(
            container,
            "flex flex-col gap-7 pt-8 pb-10 lg:gap-12",
            isTyping ? "lg:pt-14 lg:pb-[72px]" : "lg:pt-[72px] lg:pb-24",
          )}
        >
          <h1 className="flex flex-wrap items-start gap-[7px] font-display text-[24px] leading-[1.1] text-dark-teal lg:gap-[9px] lg:text-[28px]">
            Outputs of a{" "}
            <span className="border-b-[5px] border-soft-yellow-green font-bold tracking-[-0.56px]">
              Technical Writer
            </span>
          </h1>

          <DesktopSearch
            {...search}
            onPublisher={id =>
              showInList({ query: query.trim(), publishers: [id] })
            }
          />
          <MobileSearch
            {...search}
            isOpen={openDialog === "search"}
            onOpen={() => setOpenDialog("search")}
            onCancel={cancelSearch}
            onSeeAll={() => showInList({ query: query.trim() })}
          />

          {featured && <FeaturedArticle article={featured} />}
          {!isTyping && <CompaniesTicker />}
        </div>
      </div>

      <div
        ref={bodyRef}
        className={cn(
          container,
          "flex scroll-mt-[69px] gap-16 pt-8 pb-16 md:scroll-mt-24 lg:pt-14 lg:pb-28",
        )}
      >
        <aside
          aria-label="Filter articles"
          className="hidden w-64 shrink-0 lg:block"
        >
          <Filters {...filterProps} />
        </aside>

        <ArchiveList
          title={title}
          articles={filtered}
          isFiltered={hasFilters(filters)}
          onOpenFilters={() => setOpenDialog("filters")}
          onClearFilters={() => changeFilters(NO_FILTERS)}
        />
      </div>

      <FiltersDialog
        {...filterProps}
        isOpen={openDialog === "filters"}
        onClose={closeFilters}
        resultCount={filtered.length}
      />
    </main>
  )
}

export default BlogIndex
