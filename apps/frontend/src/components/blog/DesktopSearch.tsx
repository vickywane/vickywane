"use client"

import React, { useEffect, useId, useRef, useState } from "react"
import cn from "classnames"
import { FiX } from "react-icons/fi"
import ArticleRow from "./ArticleRow"
import { FilterOption, SearchResult } from "./articles"
import {
  container,
  focusRing,
  PublisherIcon,
  searchPlaceholder,
} from "./shared"

const NARROW_SHOWN = 4

export interface SearchProps {
  query: string
  onQueryChange: (query: string) => void
  results: SearchResult
  /** Filters the list by a topic instead of the search. */
  onTopic: (id: string) => void
}

interface DesktopSearchProps extends SearchProps {
  /** Filters the list by the search, for one publisher. */
  onPublisher: (id: string) => void
}

const groupTitle =
  "px-3 pb-1.5 font-display text-[14px] leading-5 font-medium text-dark-teal"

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
      "flex h-11 w-full cursor-pointer items-center gap-2.5 px-3 text-left font-display text-[13px] leading-5 text-ink hover:bg-cream",
      focusRing,
    )}
  >
    {children}
    <span className="font-code text-[12px] text-body">{option.count}</span>
  </button>
)

/**
 * Hero search on desktop. While it is in use the page below the field is
 * dimmed. The field grows once there is text in it, and the matches open in a
 * panel over the featured article. Arrow keys move through the articles and
 * Enter opens the selected one.
 */
const DesktopSearch = ({
  query,
  onQueryChange,
  results,
  onTopic,
  onPublisher,
}: DesktopSearchProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  // The list only scrolls to a row selected with the keyboard: with the mouse
  // it would move under the pointer.
  const isKeyboardMove = useRef(false)
  const listId = useId()

  const { articles, topics, publishers } = results
  const isTyping = query.length > 0
  const isPanelOpen = isOpen && query.trim().length > 0
  const optionId = (index: number) => `${listId}-${index}`

  const showActive = () => {
    if (!isKeyboardMove.current) return
    listRef.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" })
  }
  useEffect(showActive, [active, isPanelOpen])

  const change = (value: string) => {
    isKeyboardMove.current = true
    setActive(0)
    setIsOpen(true)
    onQueryChange(value)
  }

  const clear = () => {
    change("")
    inputRef.current?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      if (isTyping) clear()
      else inputRef.current?.blur()
      return
    }
    // Enter also confirms an input-method suggestion; leave that alone.
    if (!isPanelOpen || !articles.length || event.nativeEvent.isComposing)
      return

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      isKeyboardMove.current = true
      setActive(index => (index + step + articles.length) % articles.length)
    } else if (event.key === "Enter") {
      event.preventDefault()
      document.getElementById(optionId(active))?.querySelector("a")?.click()
    }
  }

  const choose = (action: () => void) => () => {
    setIsOpen(false)
    action()
  }

  return (
    <div className="hidden lg:block">
      {/* Taking the focus from the field closes the search. */}
      <div
        aria-hidden="true"
        data-testid="search-overlay"
        className={cn(
          "fixed inset-0 z-20 bg-ink/45 transition-opacity duration-200 motion-reduce:transition-none",
          !isOpen && "pointer-events-none opacity-0",
        )}
      />

      {/* As wide as the page and over the overlay, like the site header. */}
      <div className="relative z-30 bg-cream">
        <div className={cn(container, isTyping ? "pt-14" : "pt-[72px]")}>
          <div
            role="search"
            className="relative"
            onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget))
                setIsOpen(false)
            }}
          >
            <div
              className={cn(
                "flex items-center border-b-[3px]",
                isTyping
                  ? "h-20 border-dark-teal pb-[9px]"
                  : "h-14 border-ink pb-[13px] focus-within:border-dark-teal",
              )}
            >
              {/* Stands in for the caret while the field is empty. */}
              {!isTyping && (
                <span
                  aria-hidden="true"
                  className="mr-0.5 h-8 w-[3px] shrink-0 animate-caret bg-dark-teal motion-reduce:animate-none"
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
                placeholder={searchPlaceholder}
                onChange={event => change(event.target.value)}
                onFocus={() => setIsOpen(true)}
                // A choice in the panel closes it but leaves the focus here.
                onClick={() => setIsOpen(true)}
                onKeyDown={onKeyDown}
                className={cn(
                  "min-w-0 flex-1 bg-transparent font-display leading-[1.2] font-medium tracking-[-0.02em] text-ink outline-none placeholder:text-placeholder placeholder:opacity-100",
                  isTyping
                    ? "text-[44px] caret-dark-teal"
                    : "text-[28px] caret-transparent",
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
                  <FiX size={24} aria-hidden="true" />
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
                    className="px-6 py-8 font-display text-[14px] text-body"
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
                                <span className="flex-1">{topic.name}</span>
                              </NarrowButton>
                            ))}
                          </div>
                        )}
                        {publishers.length > 0 && (
                          <div className="flex flex-col gap-1">
                            <p className={groupTitle}>Written for</p>
                            {publishers
                              .slice(0, NARROW_SHOWN)
                              .map(publisher => (
                                <NarrowButton
                                  key={publisher.id}
                                  option={publisher}
                                  onClick={choose(() =>
                                    onPublisher(publisher.id),
                                  )}
                                >
                                  <PublisherIcon id={publisher.id} size={18} />
                                  <span className="flex-1">
                                    {publisher.name}
                                  </span>
                                </NarrowButton>
                              ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="min-w-0 flex-1 pt-6 pb-[11px]">
                      <p className={groupTitle}>Articles</p>
                      <ul
                        ref={listRef}
                        id={listId}
                        role="listbox"
                        aria-label="Articles"
                        // The excerpt of the selected row slides open.
                        onTransitionEnd={showActive}
                        className="max-h-[396px] overflow-y-auto overscroll-contain px-3"
                      >
                        {articles.map((article, index) => (
                          <ArticleRow
                            key={article.id}
                            article={article}
                            source="search"
                            id={optionId(index)}
                            isSelected={index === active}
                            onMouseMove={() => {
                              isKeyboardMove.current = false
                              setActive(index)
                            }}
                          />
                        ))}
                      </ul>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesktopSearch
