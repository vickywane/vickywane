import React from "react"
import Image from "next/image"
import Link from "next/link"
import cn from "classnames"
import { BlogArticle } from "./articles"
import { getPublisher } from "./publishers"

export const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dark-teal"

/** Same side padding and maximum width as the header. */
export const container =
  "mx-auto w-full max-w-[1440px] px-4 md:px-12 lg:px-16 xl:px-[120px]"

/** Opens articles published elsewhere in a new tab, the rest in-app. */
export const ArticleLink = ({
  article,
  ...props
}: { article: BlogArticle } & Omit<
  React.ComponentPropsWithRef<"a">,
  "href" | "target" | "rel"
>) =>
  article.isExternal ? (
    <a
      {...props}
      href={article.href}
      target="_blank"
      rel="noopener noreferrer"
    />
  ) : (
    <Link {...props} href={article.href} />
  )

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

export const TagList = ({ tags }: { tags: string[] }) =>
  tags.length ? (
    <ul className="flex flex-wrap gap-2">
      {tags.map(tag => (
        <li
          key={tag}
          className="border border-hairline px-[7px] py-0.5 font-display text-[13px] leading-[18px] text-body"
        >
          {tag}
        </li>
      ))}
    </ul>
  ) : null

/** Marks every occurrence of `query` in `text`. */
export const Highlight = ({ text, query }: { text: string; query: string }) => {
  const term = query.trim()
  if (!term) return <>{text}</>

  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

  // Splitting on a capture group puts the matches at the odd positions.
  return (
    <>
      {text.split(new RegExp(`(${escaped})`, "gi")).map((part, index) =>
        index % 2 ? (
          <mark
            key={index}
            className="bg-soft-yellow-green px-0.5 font-bold text-ink"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  )
}
