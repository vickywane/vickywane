"use client"

import React, { useState } from "react"
import cn from "classnames"
import { FiCheck, FiChevronDown, FiX } from "react-icons/fi"
import FullScreenDialog from "./FullScreenDialog"
import { BlogFilters, countLabel, FilterOption, NO_FILTERS } from "./articles"
import { focusRing, PublisherIcon } from "./shared"

/** Options listed before "More …". */
const OPTIONS_SHOWN = 4

interface FiltersProps {
  total: number
  categories: FilterOption[]
  publishers: FilterOption[]
  topics: FilterOption[]
  filters: BlogFilters
  onChange: (filters: BlogFilters) => void
}

const Category = ({
  name,
  count,
  isActive,
  onClick,
}: {
  name: string
  count: number
  isActive: boolean
  onClick: () => void
}) => (
  <li>
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left font-display text-[16px] leading-[22px] text-ink transition-colors",
        isActive ? "bg-soft-yellow-green font-medium" : "hover:bg-cream",
        focusRing,
      )}
    >
      <span className="flex-1">{name}</span>
      <span
        className={cn(
          "font-code text-[14px] font-normal",
          !isActive && "text-body",
        )}
      >
        {count}
      </span>
    </button>
  </li>
)

const CheckboxGroup = ({
  title,
  moreLabel,
  options,
  selected,
  onChange,
  withIcons = false,
}: {
  title: string
  /** "companies" → "More companies" / "Fewer companies" */
  moreLabel: string
  options: FilterOption[]
  selected: string[]
  onChange: (selected: string[]) => void
  withIcons?: boolean
}) => {
  const [isExpanded, setIsExpanded] = useState(false)

  if (!options.length) return null

  // A selected option stays visible when the list is short.
  const visible = options.filter(
    ({ id }, index) =>
      isExpanded || index < OPTIONS_SHOWN || selected.includes(id),
  )

  return (
    <fieldset className="border-t border-hairline px-3 pt-[23px]">
      <legend className="float-left mb-0.5 w-full font-display text-[16px] leading-[22px] font-medium text-ink lg:mb-3.5">
        {title}
      </legend>

      <div className="clear-both flex flex-col gap-0.5 lg:gap-3.5">
        {visible.map(({ id, name, count }) => (
          <label
            key={id}
            className="flex h-11 cursor-pointer items-center lg:h-5"
          >
            <span className="relative size-5 shrink-0">
              <input
                type="checkbox"
                checked={selected.includes(id)}
                onChange={event =>
                  onChange(
                    event.target.checked
                      ? [...selected, id]
                      : selected.filter(item => item !== id),
                  )
                }
                className={cn(
                  "peer size-5 cursor-pointer appearance-none border border-ink bg-white checked:bg-ink",
                  focusRing,
                )}
              />
              <FiCheck
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute top-[3px] left-[3px] hidden text-white peer-checked:block"
              />
            </span>
            {withIcons && <PublisherIcon id={id} size={20} className="ml-2" />}
            <span
              className={cn(
                "flex-1 font-display text-[15px] leading-5 text-ink",
                withIcons ? "ml-2" : "ml-3",
              )}
            >
              {name}
            </span>
            <span className="ml-2 font-code text-[13px] text-body">
              {count}
            </span>
          </label>
        ))}

        {options.length > OPTIONS_SHOWN && (
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(expanded => !expanded)}
            className={cn(
              "flex h-11 cursor-pointer items-center gap-2 self-start font-display text-[15px] leading-5 font-medium text-dark-teal lg:h-5",
              focusRing,
            )}
          >
            {isExpanded ? "Fewer" : "More"} {moreLabel}
            <FiChevronDown
              size={16}
              aria-hidden="true"
              className={cn(isExpanded && "rotate-180")}
            />
          </button>
        )}
      </div>
    </fieldset>
  )
}

/** Categories, companies and topics: the desktop sidebar and the mobile sheet. */
export const Filters = ({
  total,
  categories,
  publishers,
  topics,
  filters,
  onChange,
}: FiltersProps) => (
  <div className="flex flex-col gap-6 lg:gap-10">
    <div>
      <h2 className="mb-1 font-display text-[20px] leading-9 font-medium text-dark-teal">
        Categories
      </h2>
      <ul className="flex flex-col gap-1">
        <Category
          name="All articles"
          count={total}
          isActive={!filters.category}
          onClick={() => onChange(NO_FILTERS)}
        />
        {categories.map(({ id, name, count }) => (
          <Category
            key={id}
            name={name}
            count={count}
            isActive={filters.category === id}
            onClick={() => onChange({ ...filters, category: id })}
          />
        ))}
      </ul>
    </div>

    <CheckboxGroup
      title="Written for"
      moreLabel="companies"
      withIcons
      options={publishers}
      selected={filters.publishers}
      onChange={publishers => onChange({ ...filters, publishers })}
    />
    <CheckboxGroup
      title="Topic"
      moreLabel="topics"
      options={topics}
      selected={filters.topics}
      onChange={topics => onChange({ ...filters, topics })}
    />
  </div>
)

/** Full-screen filters below the desktop layout. Choices apply straight away. */
export const FiltersDialog = ({
  isOpen,
  onClose,
  resultCount,
  ...filters
}: FiltersProps & {
  isOpen: boolean
  onClose: () => void
  resultCount: number
}) => (
  <FullScreenDialog isOpen={isOpen} onClose={onClose} label="Filter articles">
    <div className="flex h-[69px] shrink-0 items-center justify-between border-b border-hairline px-4 md:px-12">
      <p className="font-display text-[22px] leading-[1.35] font-medium text-dark-teal">
        Filter articles
      </p>
      <button
        type="button"
        aria-label="Close filters"
        onClick={onClose}
        className={cn(
          "flex size-11 cursor-pointer items-center justify-center border border-ink",
          focusRing,
        )}
      >
        <FiX size={20} aria-hidden="true" />
      </button>
    </div>

    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-7 md:px-12">
      <Filters {...filters} />
    </div>

    <div className="shrink-0 border-t border-hairline px-4 pt-[15px] pb-4 md:px-12">
      <button
        type="button"
        onClick={onClose}
        className={cn(
          "h-[52px] w-full cursor-pointer bg-ink font-display text-[16px] font-medium text-white",
          focusRing,
        )}
      >
        Show {countLabel(resultCount)}
      </button>
    </div>
  </FullScreenDialog>
)
