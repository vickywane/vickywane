import React from "react"
import { BlogArticle } from "./articles"
import { ArticleLink, TagList } from "./shared"
import { ArticleSource } from "./tracking"

interface ArticleRowProps extends React.ComponentPropsWithRef<"li"> {
  article: BlogArticle
  /** Search results aren't under a year heading, so their date includes it. */
  source: ArticleSource
  /**
   * Makes the row an option of the desktop search, which moves the selection
   * itself: the row then follows this instead of the mouse and focus.
   */
  isSelected?: boolean
}

/**
 * An article in the archive and in the search results. On desktop, hovering or
 * focusing a row turns the title teal and opens the excerpt (the `row-active`
 * variant in globals.css).
 */
const ArticleRow = ({
  article,
  source,
  isSelected,
  ...rest
}: ArticleRowProps) => {
  const Title = source === "search" ? "p" : "h4"
  const isOption = isSelected !== undefined

  return (
    <li
      {...rest}
      role={isOption ? "option" : undefined}
      aria-selected={isSelected}
      className="article-row relative border-b-[0.5px] border-hairline pt-4 pb-[15px] last:border-b-0 lg:border-b lg:pt-[18px] lg:pb-[17px] lg:last:border-b-0"
    >
      <div className="flex flex-col gap-1.5">
        <Title className="font-display text-[14px] leading-[1.35] font-medium text-ink transition-colors lg:row-active:text-dark-teal">
          <ArticleLink
            article={article}
            source={source}
            tabIndex={isOption ? -1 : undefined}
            className="scroll-mt-36 outline-none after:absolute after:-inset-x-1 after:inset-y-0 md:scroll-mt-44 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-dark-teal"
          >
            {article.title}
          </ArticleLink>
        </Title>
        <time
          dateTime={article.date}
          className="font-code text-[12px] leading-[1.4] text-body"
        >
          {source === "search" ? article.fullDate : article.day}
        </time>
        <TagList tags={article.tags} publisherId={article.publisherId} />
      </div>

      {article.excerpt && (
        <div className="hidden grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out row-active:grid-rows-[1fr] motion-reduce:transition-none lg:grid">
          <div className="overflow-hidden">
            <p className="mt-2 line-clamp-2 font-body text-[13px] leading-[1.55] text-body">
              {article.excerpt}
            </p>
          </div>
        </div>
      )}
    </li>
  )
}

export default ArticleRow
