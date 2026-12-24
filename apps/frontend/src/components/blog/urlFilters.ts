import { BlogFilters, FilterOption } from "./articles"

/*
  Filters in the page address, so a filtered list can be shared:
  /blog?category=…&category=…&company=okta&topic=aws&topic=react&q=…&year=2023
*/
const KEYS = ["category", "company", "topic", "q", "year"]

export interface UrlFilters {
  filters: BlogFilters
  /** The year the list opens at. */
  year: number | null
}

interface Options {
  categories: FilterOption[]
  publishers: FilterOption[]
  topics: FilterOption[]
}

/** Leaves out values that don't exist, such as a category that was renamed. */
export const readFilters = (search: string, options: Options): UrlFilters => {
  const params = new URLSearchParams(search)
  const known = (key: string, list: FilterOption[]) => {
    const values = params.getAll(key)
    return list.map(({ id }) => id).filter(id => id && values.includes(id))
  }

  return {
    filters: {
      categories: known("category", options.categories),
      publishers: known("company", options.publishers),
      topics: known("topic", options.topics),
      query: params.get("q")?.trim() ?? "",
    },
    year: Number(params.get("year")) || null,
  }
}

/** Puts the filters into `search`, next to any other parameters it has. */
export const writeFilters = (
  search: string,
  { filters, year }: UrlFilters,
): string => {
  const params = new URLSearchParams(search)
  KEYS.forEach(key => params.delete(key))

  filters.categories.forEach(id => params.append("category", id))
  filters.publishers.forEach(id => params.append("company", id))
  filters.topics.forEach(id => params.append("topic", id))
  if (filters.query) params.append("q", filters.query)
  if (year) params.append("year", String(year))

  const result = params.toString()
  return result && `?${result}`
}
