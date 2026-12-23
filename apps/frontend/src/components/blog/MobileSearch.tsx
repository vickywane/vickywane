"use client"

import React, { useRef } from "react"
import cn from "classnames"
import { FiArrowRight, FiX } from "react-icons/fi"
import FullScreenDialog from "./FullScreenDialog"
import { countLabel } from "./articles"
import { getPublisher } from "./publishers"
import { ArticleLink, focusRing, Highlight, PublisherIcon } from "./shared"
import type { SearchProps } from "./DesktopSearch"

const RESULTS_SHOWN = 4

interface MobileSearchProps extends SearchProps {
  isOpen: boolean
  onOpen: () => void
  /** Closes without changing the list. */
  onCancel: () => void
  /** Filters the list by the search. */
  onSeeAll: () => void
}

/**
 * Below the desktop layout the hero field is a button that opens a full-screen
 * search, so the results aren't squeezed between the page and the keyboard.
 */
const MobileSearch = ({
  query,
  onQueryChange,
  total,
  results,
  onTopic,
  isOpen,
  onOpen,
  onCancel,
  onSeeAll,
}: MobileSearchProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const term = query.trim()
  const topic = results.topics[0]

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onOpen}
        className={cn(
          "flex h-16 w-full cursor-pointer items-center gap-3 border-b-2 border-ink pb-1.5 text-left",
          focusRing,
        )}
      >
        <span
          aria-hidden="true"
          className="h-7 w-0.5 shrink-0 animate-caret bg-dark-teal motion-reduce:animate-none"
        />
        <span
          className={cn(
            "min-w-0 flex-1 truncate font-display text-[22px] leading-[1.2] font-medium tracking-[-0.02em]",
            term ? "text-ink" : "text-placeholder",
          )}
        >
          {term || `Search ${countLabel(total)}`}
        </span>
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center bg-ink text-white"
        >
          <FiArrowRight size={22} />
        </span>
      </button>

      <FullScreenDialog
        isOpen={isOpen}
        onClose={onCancel}
        label="Search articles"
      >
        <form
          role="search"
          onSubmit={event => {
            event.preventDefault()
            if (term && results.total) onSeeAll()
          }}
          className="flex h-[76px] shrink-0 items-center gap-4 bg-cream px-4 md:px-12"
        >
          <div className="flex h-14 min-w-0 flex-1 items-center border-b-2 border-dark-teal">
            <input
              ref={inputRef}
              data-autofocus
              type="text"
              enterKeyHint="search"
              aria-label="Search articles"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={query}
              placeholder={`Search ${countLabel(total)}`}
              onChange={event => onQueryChange(event.target.value)}
              className="h-full min-w-0 flex-1 bg-transparent font-display text-[22px] leading-[1.35] font-medium tracking-[-0.02em] text-ink caret-dark-teal outline-none placeholder:text-placeholder placeholder:opacity-100"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  onQueryChange("")
                  inputRef.current?.focus()
                }}
                className={cn(
                  "flex size-11 shrink-0 cursor-pointer items-center justify-center",
                  focusRing,
                )}
              >
                <FiX size={20} aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className={cn(
              "h-11 shrink-0 cursor-pointer font-display text-[16px] font-medium text-dark-teal",
              focusRing,
            )}
          >
            Cancel
          </button>
        </form>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {term && results.total === 0 && (
            <p
              role="status"
              className="px-4 py-6 font-display text-[16px] text-body md:px-12"
            >
              No articles match “{term}”.
            </p>
          )}

          {term && topic && (
            <button
              type="button"
              onClick={() => onTopic(topic.id)}
              className={cn(
                "flex h-12 w-full cursor-pointer items-center gap-2.5 border-b border-hairline px-4 text-left font-display text-[14px] text-body md:px-12",
                focusRing,
              )}
            >
              Topic
              <span className="flex-1 text-[15px] leading-5 text-ink">
                <Highlight text={topic.name} query={query} />
              </span>
              {countLabel(topic.count)}
            </button>
          )}

          {term && results.total > 0 && (
            <>
              <ul>
                {results.articles.slice(0, RESULTS_SHOWN).map(article => {
                  const publisher = getPublisher(article.publisherId)

                  return (
                    <li key={article.id} className="border-b border-hairline">
                      <ArticleLink
                        article={article}
                        className={cn(
                          "flex flex-col gap-1.5 px-4 pt-3 pb-[11px] md:px-12",
                          focusRing,
                        )}
                      >
                        <span className="font-display text-[17px] leading-[1.35] font-medium text-ink">
                          <Highlight text={article.title} query={query} />
                        </span>
                        <span className="flex items-center gap-2 font-display text-[13px] leading-[18px] text-body">
                          <PublisherIcon id={publisher?.id} size={16} />
                          {publisher?.name}
                          <span className="font-code text-[12px]">
                            {article.fullDate}
                          </span>
                        </span>
                      </ArticleLink>
                    </li>
                  )
                })}
              </ul>
              <button
                type="button"
                onClick={onSeeAll}
                className={cn(
                  "h-[52px] cursor-pointer px-4 font-display text-[16px] font-medium text-dark-teal md:px-12",
                  focusRing,
                )}
              >
                See {results.total > 1 && "all "}
                {countLabel(results.total)}
              </button>
            </>
          )}
        </div>
      </FullScreenDialog>
    </div>
  )
}

export default MobileSearch
