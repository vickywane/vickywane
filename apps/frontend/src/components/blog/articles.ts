import { Article, BlogCategory } from "@/data/schema"
import { getBlogUrl } from "@/utils/linkTransforms"
import { plainText, tidy } from "@/components/heros/home/recentItems"
import { findPublisher, getPublisher, publishers } from "./publishers"

/** The article in the hero card. The newest article with a cover replaces it if it goes away. */
const FEATURED_SLUG =
  "kubernetes-to-the-cloud-with-aws:-deploying-a-node.js-app-to-eks"

/** Topics listed first in the filter; the rest follow by number of articles. */
const LEADING_TOPICS = ["AWS", "REST API", "React", "Kubernetes"]

const EXCERPT_LENGTH = 300

/** An article reduced to what the list, filters and search show. */
export interface BlogArticle {
  id: string
  title: string
  href: string
  isExternal: boolean
  /** Publish date, or when the document was created. ISO string. */
  date: string
  year: number
  /** "Mar 19" */
  day: string
  /** "Mar 19, 2023" */
  fullDate: string
  tags: string[]
  excerpt: string
  cover?: string
  publisherId?: string
  /** Slugs of the categories it is listed in. */
  categories: string[]
}

export interface FilterOption {
  id: string
  name: string
  count: number
}

export interface BlogIndexData {
  /** Newest first, each article once. */
  articles: BlogArticle[]
  categories: FilterOption[]
  featured?: BlogArticle
}

export interface BlogFilters {
  categories: string[]
  publishers: string[]
  topics: string[]
  query: string
}

export const NO_FILTERS: BlogFilters = {
  categories: [],
  publishers: [],
  topics: [],
  query: "",
}

export const hasFilters = ({
  categories,
  publishers,
  topics,
  query,
}: BlogFilters) =>
  Boolean(categories.length || publishers.length || topics.length || query)

// UTC, so the server and every browser print the same day.
const formatDate = (date: Date, withYear: boolean) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  })

const shorten = (text: string) =>
  text.length <= EXCERPT_LENGTH
    ? text
    : `${text.slice(0, EXCERPT_LENGTH).replace(/\s+\S*$/, "")}…`

const toBlogArticle = (article: Article, categories: string[]): BlogArticle => {
  const date = new Date(article.publish_date || article._createdAt)
  const isExternal = Boolean(article.is_external && article.url)

  return {
    id: article._id,
    title: tidy(article.title),
    href: isExternal ? (article.url as string) : getBlogUrl(article.slug),
    isExternal,
    date: date.toISOString(),
    year: date.getUTCFullYear(),
    day: formatDate(date, false),
    fullDate: formatDate(date, true),
    tags: (article.tags ?? []).map(tag => String(tag).trim()).filter(Boolean),
    excerpt: shorten(
      (article.seo_summary || plainText(article.summary))
        .replace(/\s+/g, " ")
        .trim(),
    ),
    cover: article.cover?.public_id,
    publisherId: isExternal ? findPublisher(article.url)?.id : undefined,
    categories,
  }
}

/**
 * Flattens the categories from Sanity into one list. An article can sit in two
 * categories, or be added to one twice, and still counts once.
 */
export const getBlogIndex = (blogCategories: BlogCategory[]): BlogIndexData => {
  const documents = new Map<string, Article>()
  const categoriesOf = new Map<string, string[]>()

  const categories = blogCategories.map(({ name, slug, articles }) => {
    const id = slug?.current ?? ""
    // References to deleted articles come back as null.
    const items = ((articles ?? []) as unknown as (Article | null)[]).filter(
      item => item !== null,
    )

    items.forEach(item => {
      documents.set(item._id, item)
      categoriesOf.set(item._id, [
        ...new Set([...(categoriesOf.get(item._id) ?? []), id]),
      ])
    })

    return {
      id,
      name: name ?? "",
      count: new Set(items.map(item => item._id)).size,
    }
  })

  const articles = [...documents.values()]
    .map(item => toBlogArticle(item, categoriesOf.get(item._id) ?? []))
    .sort((a, b) => b.date.localeCompare(a.date))

  const featuredId = [...documents.values()].find(
    item => item.slug?.current === FEATURED_SLUG,
  )?._id

  return {
    articles,
    categories,
    featured:
      articles.find(({ id }) => id === featuredId) ??
      articles.find(({ cover }) => cover),
  }
}

const includes = (text: string | undefined, query: string) =>
  Boolean(text?.toLowerCase().includes(query.trim().toLowerCase()))

const sameTopic = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

export const filterArticles = (
  articles: BlogArticle[],
  filters: BlogFilters,
  categoryOptions: FilterOption[],
) => {
  const { categories, publishers, topics, query } = filters

  return articles.filter(
    article =>
      (!categories.length ||
        categories.some(id => article.categories.includes(id))) &&
      (!publishers.length ||
        publishers.includes(article.publisherId as string)) &&
      (!topics.length ||
        topics.some(topic =>
          article.tags.some(tag => sameTopic(tag, topic)),
        )) &&
      (!query || matchesQuery(article, query, categoryOptions)),
  )
}

const matchesQuery = (
  article: BlogArticle,
  query: string,
  categories: FilterOption[],
) =>
  includes(article.title, query) ||
  article.tags.some(tag => includes(tag, query)) ||
  includes(getPublisher(article.publisherId)?.name, query) ||
  categories.some(
    ({ id, name }) => article.categories.includes(id) && includes(name, query),
  )

/** Publishers with at least one article, most articles first. */
export const getPublisherOptions = (articles: BlogArticle[]): FilterOption[] =>
  publishers
    .map(({ id, name }) => ({
      id,
      name,
      count: articles.filter(article => article.publisherId === id).length,
    }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)

/** Every tag in use: the leading topics, then most articles first. */
export const getTopicOptions = (articles: BlogArticle[]): FilterOption[] => {
  const topics = new Map<string, FilterOption>()

  articles.forEach(({ tags }) =>
    new Map(tags.map(tag => [tag.toLowerCase(), tag])).forEach((name, id) => {
      const topic = topics.get(id)
      topics.set(id, {
        id,
        name: topic?.name ?? name,
        count: (topic?.count ?? 0) + 1,
      })
    }),
  )

  const rank = ({ name }: FilterOption) => {
    const index = LEADING_TOPICS.findIndex(topic => sameTopic(topic, name))
    return index === -1 ? LEADING_TOPICS.length : index
  }

  return [...topics.values()].sort(
    (a, b) => rank(a) - rank(b) || b.count - a.count,
  )
}

export interface SearchResult {
  /** Articles to list: title matches, or every match when no title does. */
  articles: BlogArticle[]
  /** Every match, including by topic, publisher and category. */
  total: number
  topics: FilterOption[]
  publishers: FilterOption[]
}

/** One letter matches almost everything, so results start at two. */
export const isSearchable = (query: string) => query.trim().length >= 2

export const searchArticles = (
  { articles, categories }: BlogIndexData,
  query: string,
): SearchResult => {
  const matches = filterArticles(articles, { ...NO_FILTERS, query }, categories)
  const titleMatches = matches.filter(({ title }) => includes(title, query))

  return {
    articles: titleMatches.length ? titleMatches : matches,
    total: matches.length,
    topics: getTopicOptions(articles)
      .filter(({ name }) => includes(name, query))
      .sort(
        (a, b) =>
          Number(sameTopic(b.name, query.trim())) -
          Number(sameTopic(a.name, query.trim())),
      ),
    publishers: getPublisherOptions(matches),
  }
}

export const groupByYear = (articles: BlogArticle[]) => {
  const groups: { year: number; articles: BlogArticle[] }[] = []

  articles.forEach(article => {
    const last = groups[groups.length - 1]
    if (last?.year === article.year) last.articles.push(article)
    else groups.push({ year: article.year, articles: [article] })
  })

  return groups
}

export const countLabel = (count: number) =>
  `${count} ${count === 1 ? "article" : "articles"}`
