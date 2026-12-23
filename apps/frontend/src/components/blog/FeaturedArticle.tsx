import React from "react"
import Image from "next/image"
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi"
import { ImageLoader } from "@/utils/Cloudinary"
import { firstSentence } from "@/components/heros/home/recentItems"
import { BlogArticle } from "./articles"
import { getPublisher } from "./publishers"
import { ArticleLink, PublisherIcon, TagList } from "./shared"

/** Hero card: cover beside the text on desktop, above it on smaller screens. */
const FeaturedArticle = ({ article }: { article: BlogArticle }) => {
  const { title, fullDate, tags, excerpt, cover, isExternal } = article
  const publisher = getPublisher(article.publisherId)
  const Arrow = isExternal ? FiArrowUpRight : FiArrowRight

  return (
    <article className="group relative flex flex-col border border-ink bg-white lg:min-h-[300px] lg:flex-row">
      {cover && (
        <div className="relative aspect-[2/1] border-b border-ink lg:aspect-auto lg:w-1/2 lg:border-r lg:border-b-0">
          <Image
            loader={ImageLoader}
            fill
            priority
            sizes="(min-width: 1024px) 600px, 100vw"
            alt=""
            src={cover}
            className="object-cover"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between gap-5 p-[19px] lg:px-8 lg:py-[27px]">
        <div className="flex flex-col gap-3">
          <p className="font-code text-[13px] leading-[18px] text-body">
            {fullDate}
          </p>
          <h2 className="font-display text-[22px] leading-[1.28] font-medium text-ink transition-colors group-hover:text-dark-teal lg:text-[26px]">
            <ArticleLink
              article={article}
              className="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-dark-teal"
            >
              {title}
            </ArticleLink>
          </h2>
          <TagList tags={tags} />
          <p className="font-body text-[15px] leading-[1.55] text-body line-clamp-3 lg:line-clamp-2">
            {firstSentence(excerpt)}
          </p>
        </div>

        <p className="flex items-center gap-2.5 font-display text-[16px] leading-[22px] font-medium text-dark-teal">
          <PublisherIcon id={publisher?.id} size={20} />
          {publisher ? `Read on ${publisher.name}` : "Read article"}
          <Arrow size={20} aria-hidden="true" />
        </p>
      </div>
    </article>
  )
}

export default FeaturedArticle
