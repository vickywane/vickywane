"use client"

import React, { useEffect, useId, useRef, useState } from "react"
import cn from "classnames"
import { FiX } from "react-icons/fi"
import { countLabel, FilterOption, SearchResult } from "./articles"
import { getPublisher } from "./publishers"
import { ArticleLink, focusRing, Highlight, PublisherIcon } from "./shared"

const NARROW_SHOWN = 4

export interface SearchProps {
  query: string
  onQueryChange: (query: string) => void
  total: number
  results: SearchResult
  /** Filters the list by a topic instead of the search. */
  onTopic: (id: string) => void
}

interface DesktopSearchProps extends SearchProps {
  /** Filters the list by the search, for one publisher. */
  onPublisher: (id: string) => void
}

const groupTitle =
  "px-3 pb-1.5 font-display text-[16px] leading-[22px] font-medium text-dark-teal"

const NarrowButton = ({
  option,
  onClick,
  children,
}: {
  option: FilterOption
  onClick: () => void
  children: React.ReactNode
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "flex h-11 w-full cursor-pointer items-center gap-2.5 px-3 text-left font-display text-[15px] leading-5 text-ink hover:bg-cream",
      focusRing,
    )}
  >
    {children}
    <span className="font-code text-[13px] text-body">{option.count}</span>
  </button>
)

/**
 * Hero search on desktop. The field grows once there is text in it, and the
 * matches open in a panel over the featured article. Arrow keys move through
 * the articles and Enter opens the highlighted one.
 */
const DesktopSearch = ({
  query,
  onQueryChange,
  total,
  results,
  onTopic,
  onPublisher,
}: DesktopSearchProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()

  const { articles, topics, publishers } = results
  const isTyping = query.length > 0
  const isPanelOpen = isOpen && query.trim().length > 0
  const optionId = (index: number) => `${listId}-${index}`

  useEffect(() => {
    if (!isPanelOpen) return
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" })
  }, [active, isPanelOpen])

  const change = (value: string) => {
    setActive(0)
    setIsOpen(true)
    onQueryChange(value)
  }

  const clear = () => {
    change("")
    inputRef.current?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && isTyping) {
      event.preventDefault()
      clear()
      return
    }
    // Enter also confirms an input-method suggestion; leave that alone.
    if (!isPanelOpen || !articles.length || event.nativeEvent.isComposing)
      return

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive(index => (index + step + articles.length) % articles.length)
    } else if (event.key === "Enter") {
      event.preventDefault()
      document.getElementById(optionId(active))?.click()
    }
  }

  const choose = (action: () => void) => () => {
    setIsOpen(false)
    action()
  }

  return (
    <div
      role="search"
      className="relative hidden lg:block"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
    >
      <div
        className={cn(
          "flex items-center border-b-[3px]",
          isTyping
            ? "h-[104px] border-dark-teal pb-[9px]"
            : "h-16 border-ink pb-[13px] focus-within:border-dark-teal",
        )}
      >
        {/* Stands in for the caret while the field is empty. */}
        {!isTyping && (
          <span
            aria-hidden="true"
            className="mr-4 h-10 w-[3px] shrink-0 animate-caret bg-dark-teal motion-reduce:animate-none"
          />
        )}
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Search articles"
          aria-expanded={isPanelOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            isPanelOpen && articles.length ? optionId(active) : undefined
          }
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={`Search ${countLabel(total)}`}
          onChange={event => change(event.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            "min-w-0 flex-1 bg-transparent font-display leading-[1.2] font-medium tracking-[-0.02em] text-ink outline-none placeholder:text-placeholder placeholder:opacity-100",
            isTyping
              ? "text-[60px] caret-dark-teal"
              : "text-[36px] caret-transparent",
          )}
        />
        {isTyping && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={clear}
            className={cn(
              "flex size-16 shrink-0 cursor-pointer items-center justify-center text-ink",
              focusRing,
            )}
          >
            <FiX size={28} aria-hidden="true" />
          </button>
        )}
      </div>

      {isPanelOpen && (
        // Keeps focus in the field: Safari doesn't focus a clicked button, so
        // the blur would close the panel before the click lands.
        <div
          onMouseDown={event => event.preventDefault()}
          className="absolute inset-x-0 top-full z-20 flex border border-t-0 border-ink bg-white"
        >
          {results.total === 0 ? (
            <p
              role="status"
              className="px-6 py-8 font-display text-[16px] text-body"
            >
              No articles match “{query.trim()}”.
            </p>
          ) : (
            <>
              {(topics.length > 0 || publishers.length > 0) && (
                <div className="w-[272px] shrink-0 border-r border-hairline px-3 pt-6 pb-3">
                  {topics.length > 0 && (
                    <div className="mb-4 flex flex-col gap-1">
                      <p className={groupTitle}>Topic</p>
                      {topics.slice(0, NARROW_SHOWN).map(topic => (
                        <NarrowButton
                          key={topic.id}
                          option={topic}
                          onClick={choose(() => onTopic(topic.id))}
                        >
                          <span className="flex-1">
                            <Highlight text={topic.name} query={query} />
                          </span>
                        </NarrowButton>
                      ))}
                    </div>
                  )}
                  {publishers.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <p className={groupTitle}>Written for</p>
                      {publishers.slice(0, NARROW_SHOWN).map(publisher => (
                        <NarrowButton
                          key={publisher.id}
                          option={publisher}
                          onClick={choose(() => onPublisher(publisher.id))}
                        >
                          <PublisherIcon id={publisher.id} size={20} />
                          <span className="flex-1">{publisher.name}</span>
                        </NarrowButton>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="min-w-0 flex-1 px-3 pt-6 pb-[11px]">
                <p className={groupTitle}>Articles</p>
                <ul
                  ref={listRef}
                  id={listId}
                  role="listbox"
                  aria-label="Articles"
                  className="max-h-[396px] overflow-y-auto overscroll-contain"
                >
                  {articles.map((article, index) => {
                    const publisher = getPublisher(article.publisherId)

                    return (
                      <li key={article.id} role="presentation">
                        <ArticleLink
                          article={article}
                          id={optionId(index)}
                          role="option"
                          aria-selected={index === active}
                          tabIndex={-1}
                          onMouseMove={() => setActive(index)}
                          className={cn(
                            "flex min-h-[72px] items-center gap-5 border-b px-3 py-2",
                            index === active
                              ? "border-transparent bg-cream"
                              : "border-hairline",
                            index === articles.length - 1 &&
                              "border-transparent",
                          )}
                        >
                          <span className="w-[100px] shrink-0 font-code text-[13px] leading-[1.4] text-body">
                            {article.fullDate}
                          </span>
                          <span className="min-w-0 flex-1 font-display text-[17px] leading-[1.35] font-medium text-ink">
                            <Highlight text={article.title} query={query} />
                          </span>
                          {publisher && (
                            <span className="flex shrink-0 items-center gap-2 font-display text-[14px] leading-[19px] text-body">
                              <PublisherIcon id={publisher.id} size={18} />
                              {publisher.name}
                            </span>
                          )}
                        </ArticleLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default DesktopSearch
