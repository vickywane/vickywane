import React from "react"
import Image from "next/image"
import Link from "next/link"
import cn from "classnames"
import { BlogArticle } from "./articles"
import { getPublisher } from "./publishers"
import { ArticleSource, trackArticle } from "./tracking"

/** Without `outline-none`, which would also cancel the outline on focus. */
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-teal"

export const searchPlaceholder = "Find an article"

/** Same side padding and maximum width as the header. */
export const container =
  "mx-auto w-full max-w-[1440px] px-4 md:px-12 lg:px-16 xl:px-[120px]"

/**
 * Opens articles published elsewhere in a new tab, the rest in-app, and counts
 * the click.
 */
export const ArticleLink = ({
  article,
  source,
  ...rest
}: { article: BlogArticle; source: ArticleSource } & Omit<
  React.ComponentPropsWithRef<"a">,
  "href" | "target" | "rel" | "onClick" | "onAuxClick"
>) => {
  const props = {
    ...rest,
    href: article.href,
    onClick: () => trackArticle(article, source),
    // The middle button opens a new tab without a click event.
    onAuxClick: (event: React.MouseEvent) => {
      if (event.button === 1) trackArticle(article, source)
    },
  }

  return article.isExternal ? (
    <a {...props} target="_blank" rel="noopener noreferrer" />
  ) : (
    <Link {...props} />
  )
}

/** Square company icon. Renders nothing for a publisher without one. */
export const PublisherIcon = ({
  id,
  size,
  className,
}: {
  id?: string
  size: number
  className?: string
}) => {
  const src = getPublisher(id)?.icon
  if (!src) return null

  return (
    <Image
      unoptimized
      src={src}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("shrink-0 object-contain", className)}
    />
  )
}

const tagStyle =
  "border-[0.5px] border-hairline px-[7px] py-0.5 font-display text-[12px] leading-[18px] text-body lg:border"

/** An article's topics, after the company it was written for if given. */
export const TagList = ({
  tags,
  publisherId,
}: {
  tags: string[]
  publisherId?: string
}) => {
  const publisher = getPublisher(publisherId)
  if (!publisher && !tags.length) return null

  return (
    <ul className="flex flex-wrap gap-2">
      {publisher && (
        <li className={cn("flex items-center gap-1.5", tagStyle)}>
          <PublisherIcon id={publisher.id} size={14} />
          {publisher.name}
        </li>
      )}
      {tags.map(tag => (
        <li key={tag} className={tagStyle}>
          {tag}
        </li>
      ))}
    </ul>
  )
}
