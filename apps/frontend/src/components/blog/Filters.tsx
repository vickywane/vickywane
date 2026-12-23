"use client"

import React, { useId, useState } from "react"
import cn from "classnames"
import { FiChevronDown, FiX } from "react-icons/fi"
import FullScreenDialog from "./FullScreenDialog"
import {
  BlogFilters,
  countLabel,
  FilterOption,
  hasFilters,
  NO_FILTERS,
} from "./articles"
import { focusRing, PublisherIcon } from "./shared"
import type { FilterClick } from "./tracking"

/** Companies and topics listed before "More …". */
const OPTIONS_SHOWN = 4

interface FiltersProps {
  total: number
  categories: FilterOption[]
  publishers: FilterOption[]
  topics: FilterOption[]
  filters: BlogFilters
  onChange: (filters: BlogFilters, click: FilterClick) => void
}

const FilterRow = ({
  name,
  count,
  icon,
  isActive,
  onClick,
}: {
  name: string
  count: number
  icon?: React.ReactNode
  isActive: boolean
  onClick: () => void
}) => (
  <li>
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left font-display text-[13px] leading-[22px] text-ink transition-colors lg:py-1.5",
        isActive ? "bg-soft-yellow-green font-medium" : "hover:bg-cream",
        focusRing,
      )}
    >
      {icon}
      <span className="flex-1">{name}</span>
      <span
        className={cn(
          "font-code text-[11px] font-normal",
          !isActive && "text-body",
        )}
      >
        {count}
      </span>
    </button>
  </li>
)

/** Any number of the options can be on; a click turns one on or off. */
const FilterGroup = ({
  title,
  options,
  selected,
  onChange,
  moreLabel,
  withIcons = false,
  className,
  children,
}: {
  title: string
  options: FilterOption[]
  selected: string[]
  onChange: (
    selected: string[],
    click: Pick<FilterClick, "value" | "action">,
  ) => void
  /** "companies" → "More companies". Without it every option is listed. */
  moreLabel?: string
  withIcons?: boolean
  className?: string
  /** Rows above the options. */
  children?: React.ReactNode
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const titleId = useId()

  if (!options.length) return null

  // A selected option stays visible when the list is short.
  const visible = options.filter(
    ({ id }, index) =>
      !moreLabel ||
      isExpanded ||
      index < OPTIONS_SHOWN ||
      selected.includes(id),
  )

  const toggle = (id: string) =>
    selected.includes(id)
      ? onChange(
          selected.filter(item => item !== id),
          { value: id, action: "remove" },
        )
      : onChange([...selected, id], { value: id, action: "add" })

  return (
    <div role="group" aria-labelledby={titleId} className={className}>
      <h2
        id={titleId}
        className="mb-3 px-3 font-display text-[14px] leading-5 font-medium text-dark-teal lg:mb-3.5"
      >
        {title}
      </h2>
      <ul className="flex flex-col gap-1">
        {children}
        {visible.map(({ id, name, count }) => (
          <FilterRow
            key={id}
            name={name}
            count={count}
            icon={withIcons && <PublisherIcon id={id} size={18} />}
            isActive={selected.includes(id)}
            onClick={() => toggle(id)}
          />
        ))}
      </ul>

      {moreLabel && options.length > OPTIONS_SHOWN && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(expanded => !expanded)}
          className={cn(
            "mt-1 flex cursor-pointer items-center gap-2 px-3 py-2.5 font-display text-[13px] leading-[22px] font-medium text-dark-teal lg:py-1.5",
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
  )
}

const divided = "border-t-[0.5px] border-hairline pt-[23px] lg:border-t"

/** Categories, companies and topics: the desktop sidebar and the mobile sheet. */
export const Filters = ({
  total,
  categories,
  publishers,
  topics,
  filters,
  onChange,
}: FiltersProps) => (
  <div className="flex flex-col gap-6 lg:gap-8">
    <FilterGroup
      title="Categories"
      options={categories}
      selected={filters.categories}
      onChange={(categories, click) =>
        onChange({ ...filters, categories }, { type: "category", ...click })
      }
    >
      <FilterRow
        name="All articles"
        count={total}
        isActive={!hasFilters(filters)}
        onClick={() => onChange(NO_FILTERS, { type: "category", value: "all" })}
      />
    </FilterGroup>
    <FilterGroup
      title="Written for"
      moreLabel="companies"
      withIcons
      className={divided}
      options={publishers}
      selected={filters.publishers}
      onChange={(publishers, click) =>
        onChange({ ...filters, publishers }, { type: "company", ...click })
      }
    />
    <FilterGroup
      title="Topic"
      moreLabel="topics"
      className={divided}
      options={topics}
      selected={filters.topics}
      onChange={(topics, click) =>
        onChange({ ...filters, topics }, { type: "topic", ...click })
      }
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
    <div className="flex h-[69px] shrink-0 items-center justify-between border-b-[0.5px] border-hairline px-4 md:px-12">
      <p className="font-display text-[18px] leading-[1.35] font-medium text-dark-teal">
        Filter articles
      </p>
      <button
        type="button"
        aria-label="Close filters"
        onClick={onClose}
        className={cn(
          "flex size-11 cursor-pointer items-center justify-center border-[0.5px] border-ink",
          focusRing,
        )}
      >
        <FiX size={20} aria-hidden="true" />
      </button>
    </div>

    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-5 pb-7 md:px-12">
      <Filters {...filters} />
    </div>

    <div className="shrink-0 border-t-[0.5px] border-hairline px-4 pt-[15px] pb-4 md:px-12">
      <button
        type="button"
        onClick={onClose}
        className={cn(
          "h-[52px] w-full cursor-pointer bg-ink font-display text-[14px] font-medium text-white",
          focusRing,
        )}
      >
        Show {countLabel(resultCount)}
      </button>
    </div>
  </FullScreenDialog>
)
