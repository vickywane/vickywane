import { trackEvent } from "@/utils/analytics"
import { BlogArticle } from "./articles"

export interface FilterClick {
  type: "category" | "company" | "topic" | "search" | "year"
  /** The id the filter has in the page address, or "all". */
  value: string
  action?: "add" | "remove"
}

/** Where on the page the article was opened from. */
export type ArticleSource = "featured" | "list" | "search"

export const trackFilter = ({ type, value, action = "add" }: FilterClick) =>
  trackEvent("blog_filter", {
    filter_type: type,
    filter_value: value,
    filter_action: action,
  })

export const trackArticle = (article: BlogArticle, source: ArticleSource) =>
  trackEvent("blog_article_click", {
    article_title: article.title,
    article_url: article.href,
    article_company: article.publisherId,
    click_source: source,
  })
