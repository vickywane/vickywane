"use client"

import React, { useRef } from "react"
import cn from "classnames"
import { FiX } from "react-icons/fi"
import { container, focusRing, searchPlaceholder } from "./shared"

interface MobileSearchProps {
  query: string
  onQueryChange: (query: string) => void
  /** The search is in use, also once the keyboard is put away. */
  isActive: boolean
  onOpen: () => void
  /** The reader stopped typing: the keyboard is put away. */
  onDone: () => void
  /** Clears the search and leaves it. */
  onCancel: () => void
}

/**
 * Hero search below the desktop layout. It has no results of its own: the
 * article list below follows what is typed.
 */
const MobileSearch = ({
  query,
  onQueryChange,
  isActive,
  onOpen,
  onDone,
  onCancel,
}: MobileSearchProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  const cancel = () => {
    inputRef.current?.blur()
    onCancel()
  }

  return (
    <form
      role="search"
      onSubmit={event => {
        event.preventDefault()
        inputRef.current?.blur()
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && isActive) cancel()
      }}
      className={cn(container, "pt-8 pb-2.5 lg:hidden")}
    >
      <div
        className={cn(
          "flex h-14 items-center border-b",
          isActive ? "border-dark-teal" : "border-ink",
        )}
      >
        {/* Stands in for the caret while the field is empty. */}
        {!query && (
          <span
            aria-hidden="true"
            className="mr-0.5 h-6 w-0.5 shrink-0 animate-caret bg-dark-teal motion-reduce:animate-none"
          />
        )}
        <input
          ref={inputRef}
          type="text"
          enterKeyHint="search"
          aria-label="Search articles"
          autoComplete="off"
          autoCapitalize="none"
          // iOS would change "aws" to "was".
          autoCorrect="off"
          spellCheck={false}
          value={query}
          placeholder={searchPlaceholder}
          onFocus={onOpen}
          onBlur={onDone}
          onChange={event => onQueryChange(event.target.value)}
          className={cn(
            "h-full min-w-0 flex-1 scroll-mt-28 bg-transparent font-display text-[18px] leading-[1.35] font-medium tracking-[-0.02em] text-ink outline-none placeholder:text-placeholder placeholder:opacity-100",
            query ? "caret-dark-teal" : "caret-transparent",
          )}
        />
        {isActive && (
          <button
            type="button"
            aria-label="Cancel search"
            onClick={cancel}
            className={cn(
              "flex size-11 shrink-0 cursor-pointer items-center justify-center text-ink",
              focusRing,
            )}
          >
            <FiX size={20} aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  )
}

export default MobileSearch
